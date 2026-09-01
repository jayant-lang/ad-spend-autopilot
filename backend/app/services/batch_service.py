import datetime
from typing import Any, Dict, List
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.budget_optimizer import budget_optimizer
from app.agents.performance_analyst import performance_analyst
from app.models.entities import (
    Approval,
    Campaign,
    CampaignMemory,
    CampaignMetric,
    Organization,
    Recommendation,
)
from app.policy.engine import policy_engine
from app.rocketride.pipeline_runner import pipeline_runner
from app.services.action_executor import action_executor
from app.services.audit_service import audit_service


class BatchOptimizationService:
    """
    Batch Optimization Engine.
    Executes RocketRide multi-agent pipelines over hundreds of campaigns.
    Applies deterministic policy validation and splits actions into Auto-Execution vs Human Approval.
    """

    @classmethod
    async def run_optimization_cycle(
        cls,
        db: AsyncSession,
        organization_id: str,
        actor_email: str = "autopilot@rocketride.ai",
        actor_role: str = "AUTOPILOT"
    ) -> Dict[str, Any]:
        # 1. Fetch Organization
        org_res = await db.execute(
            select(Organization).where(Organization.id == organization_id)
        )
        org = org_res.scalar_one_or_none()
        if not org:
            raise ValueError(f"Organization {organization_id} not found.")

        # 2. Fetch Active Campaigns
        campaigns_res = await db.execute(
            select(Campaign).where(
                Campaign.organization_id == organization_id,
                Campaign.status == "ACTIVE"
            )
        )
        campaigns = list(campaigns_res.scalars().all())

        if not campaigns:
            return {
                "message": "No active campaigns found to optimize.",
                "total_campaigns": 0,
                "auto_executed": 0,
                "requiring_approval": 0,
            }

        # 3. Run RocketRide Campaign Analysis Pipeline
        analysis_trace = await pipeline_runner.run_pipeline(
            db=db,
            pipeline_filename="campaign_analysis.pipe",
            input_data={"records_count": len(campaigns)},
            organization_id=organization_id,
        )

        # Pre-fetch 7-day aggregated metrics for all campaigns in a SINGLE fast query
        seven_days_ago = datetime.date.today() - datetime.timedelta(days=7)
        metrics_res = await db.execute(
            select(
                CampaignMetric.campaign_id,
                func.sum(CampaignMetric.spend).label("spend"),
                func.sum(CampaignMetric.revenue).label("revenue"),
                func.sum(CampaignMetric.conversions).label("conversions"),
                func.sum(CampaignMetric.clicks).label("clicks"),
                func.sum(CampaignMetric.impressions).label("impressions"),
            ).where(
                CampaignMetric.date >= seven_days_ago
            ).group_by(CampaignMetric.campaign_id)
        )
        metrics_map = {row.campaign_id: row for row in metrics_res.all()}

        auto_executed_count = 0
        requiring_approval_count = 0
        recommendations_created: List[Dict[str, Any]] = []

        # 4. Iterate and Analyze Each Campaign
        for campaign in campaigns:
            metric_row = metrics_map.get(campaign.id)
            spend = float(metric_row.spend if metric_row and metric_row.spend else 0.0)
            revenue = float(metric_row.revenue if metric_row and metric_row.revenue else 0.0)
            conversions = int(metric_row.conversions if metric_row and metric_row.conversions else 0)

            # High-speed performance diagnosis
            metrics_7d = {
                "spend": spend,
                "revenue": revenue,
                "conversions": conversions,
            }
            diagnosis = performance_analyst._calculate_deterministic_diagnosis(
                campaign_id=campaign.id,
                current_budget=campaign.daily_budget,
                target_roas=campaign.target_roas or 2.5,
                target_cpa=campaign.target_cpa or 500.0,
                metrics_7d=metrics_7d
            )

            # Update campaign performance status
            campaign.performance_status = diagnosis.status

            # Calculate proposed budget modification
            ai_rec = budget_optimizer._calculate_deterministic_recommendation(
                analysis=diagnosis,
                current_budget=campaign.daily_budget,
            )

            # 5. Deterministic Policy Engine Evaluation (Unbypassable Boundary)
            is_anomaly = (diagnosis.status == "ANOMALY")
            policy_result = policy_engine.evaluate_recommendation(
                current_budget=campaign.daily_budget,
                proposed_budget=ai_rec.proposed_budget,
                confidence=ai_rec.confidence,
                risk_level=ai_rec.risk_level,
                conversion_count=conversions,
                last_optimized_at=campaign.last_optimized_at,
                is_anomaly=is_anomaly,
                org_kill_switch=org.kill_switch_enabled,
                campaign_kill_switch=campaign.kill_switch_enabled,
            )

            # 6. Save Recommendation Record
            rec_status = "PENDING"
            policy_status_str = "APPROVED_AUTO" if policy_result.is_approved_for_auto_execution else "REQUIRES_APPROVAL"

            recommendation = Recommendation(
                organization_id=organization_id,
                campaign_id=campaign.id,
                action_type=ai_rec.action_type,
                current_budget=ai_rec.current_budget,
                proposed_budget=ai_rec.proposed_budget,
                change_percent=ai_rec.change_percent,
                confidence=ai_rec.confidence,
                risk_level=policy_result.risk_level,
                reason=ai_rec.reason,
                evidence=[e.model_dump() for e in ai_rec.evidence],
                requires_human_approval=policy_result.requires_human_approval,
                policy_status=policy_status_str,
                policy_notes=policy_result.notes,
                status=rec_status,
                pipeline_run_id=analysis_trace.id,
            )
            db.add(recommendation)
            await db.flush()

            # 7. Route based on Policy Decision
            if policy_result.is_approved_for_auto_execution:
                # Safe for Auto-Execution (Low Risk & <= 15% change)
                success, action, msg = await action_executor.execute_budget_change(
                    db=db,
                    organization_id=organization_id,
                    campaign_id=campaign.id,
                    new_budget=ai_rec.proposed_budget,
                    reason=f"AUTONOMOUS_POLICY_EXECUTION: {ai_rec.reason}",
                    executed_by="AUTONOMOUS_POLICY",
                    recommendation_id=recommendation.id,
                    actor_email=actor_email,
                    actor_role=actor_role,
                    pipeline_run_id=analysis_trace.id,
                )
                if success:
                    auto_executed_count += 1
            else:
                # High Risk / Violates auto-thresholds -> Escalate to Human Approval Center
                requiring_approval_count += 1
                approval = Approval(
                    organization_id=organization_id,
                    recommendation_id=recommendation.id,
                    campaign_id=campaign.id,
                    status="PENDING",
                    requested_budget=ai_rec.proposed_budget,
                )
                db.add(approval)

            recommendations_created.append({
                "campaign_id": campaign.id,
                "campaign_name": campaign.name,
                "action_type": ai_rec.action_type,
                "current_budget": campaign.daily_budget,
                "proposed_budget": ai_rec.proposed_budget,
                "change_percent": ai_rec.change_percent,
                "auto_executed": policy_result.is_approved_for_auto_execution,
                "requires_approval": policy_result.requires_human_approval,
                "notes": policy_result.notes,
            })

        # 8. Record Campaign Memory Insight
        memory_insight = CampaignMemory(
            organization_id=organization_id,
            topic="BUDGET_OPTIMIZATION_CYCLE",
            insight=f"Analyzed {len(campaigns)} campaigns. Auto-scaled {auto_executed_count} winners within +/- 15% safety band; escalated {requiring_approval_count} high-impact changes to Human Approval Center.",
            confidence=0.95,
            evidence_data={"auto_executed": auto_executed_count, "pending_approval": requiring_approval_count},
        )
        db.add(memory_insight)

        await db.commit()

        return {
            "status": "SUCCESS",
            "pipeline_task_token": analysis_trace.task_token,
            "duration_ms": analysis_trace.duration_ms,
            "total_campaigns_processed": len(campaigns),
            "auto_executed_count": auto_executed_count,
            "requiring_human_approval_count": requiring_approval_count,
            "recommendations": recommendations_created,
        }


batch_optimization_service = BatchOptimizationService()
