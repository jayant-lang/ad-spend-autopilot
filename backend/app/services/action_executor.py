import datetime
import hashlib
import json
from typing import Any, Dict, Optional, Tuple
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.entities import Action, Campaign, Recommendation
from app.policy.kill_switch import KillSwitchManager
from app.providers.mock import get_platform_provider
from app.services.audit_service import audit_service


class ActionExecutor:
    """
    Action Execution Layer.
    Executes real or simulated budget/status updates idempotently.
    Enforces kill switches, records before/after states, and logs to immutable audit trail.
    """

    @staticmethod
    def generate_idempotency_key(
        organization_id: str,
        campaign_id: str,
        proposed_value: float,
        timestamp_day: str
    ) -> str:
        """Generate deterministic idempotency key to prevent duplicate applications."""
        raw_key = f"{organization_id}:{campaign_id}:BUDGET_CHANGE:{proposed_value:.2f}:{timestamp_day}"
        return hashlib.sha256(raw_key.encode("utf-8")).hexdigest()

    @classmethod
    async def execute_budget_change(
        cls,
        db: AsyncSession,
        organization_id: str,
        campaign_id: str,
        new_budget: float,
        reason: str,
        executed_by: str = "AUTONOMOUS_POLICY",
        recommendation_id: Optional[str] = None,
        approval_id: Optional[str] = None,
        actor_email: str = "system@adspendautopilot.io",
        actor_role: str = "SYSTEM",
        pipeline_run_id: Optional[str] = None,
    ) -> Tuple[bool, Optional[Action], str]:
        """
        Execute budget change safely.
        1. Check Kill Switch
        2. Verify Idempotency
        3. Execute via AdPlatformProvider (DRY RUN / LIVE)
        4. Mutate Database State
        5. Write Action & Audit Records
        """
        # 1. Kill Switch Check
        allowed, ks_msg = await KillSwitchManager.is_execution_allowed(
            db=db,
            organization_id=organization_id,
            campaign_id=campaign_id
        )
        if not allowed:
            return False, None, f"Action blocked: {ks_msg}"

        # 2. Fetch Campaign
        result = await db.execute(
            select(Campaign).where(
                Campaign.id == campaign_id,
                Campaign.organization_id == organization_id
            )
        )
        campaign = result.scalar_one_or_none()
        if not campaign:
            return False, None, f"Campaign {campaign_id} not found."

        # 3. Check Idempotency Key
        today_str = datetime.date.today().isoformat()
        idempotency_key = cls.generate_idempotency_key(
            organization_id=organization_id,
            campaign_id=campaign_id,
            proposed_value=new_budget,
            timestamp_day=today_str
        )

        existing_action = await db.execute(
            select(Action).where(Action.idempotency_key == idempotency_key)
        )
        if existing_action.scalar_one_or_none() or campaign.daily_budget == new_budget:
            return False, None, f"IDEMPOTENCY_BLOCKED: Identical action was already executed today ({idempotency_key})."

        before_state = {
            "daily_budget": campaign.daily_budget,
            "status": campaign.status,
            "performance_status": campaign.performance_status,
        }

        # 4. Ad Platform Provider Execution
        is_dry_run = (settings.AD_EXECUTION_MODE == "dry_run")
        provider = get_platform_provider(campaign.platform)
        provider_resp = await provider.update_campaign_budget(
            external_campaign_id=campaign.external_id,
            new_daily_budget=new_budget,
            currency=campaign.currency,
            dry_run=is_dry_run
        )

        after_state = {
            "daily_budget": new_budget,
            "status": campaign.status,
            "performance_status": campaign.performance_status,
        }

        # 5. Mutate Campaign State
        campaign.daily_budget = new_budget
        campaign.last_optimized_at = datetime.datetime.now(datetime.timezone.utc)

        # 6. Record Action
        action_type = "INCREASE_BUDGET" if new_budget > before_state["daily_budget"] else "DECREASE_BUDGET"
        action = Action(
            organization_id=organization_id,
            campaign_id=campaign_id,
            recommendation_id=recommendation_id,
            approval_id=approval_id,
            action_type=action_type,
            idempotency_key=idempotency_key,
            before_state=before_state,
            after_state=after_state,
            execution_mode="dry_run" if is_dry_run else "live",
            execution_status="SIMULATED_SUCCESS" if is_dry_run else "LIVE_SUCCESS",
            executed_by=executed_by,
            reason=reason,
            confidence=0.95,
            pipeline_run_id=pipeline_run_id,
        )
        db.add(action)

        # If linked to recommendation, mark recommendation as EXECUTED
        if recommendation_id:
            await db.execute(
                update(Recommendation)
                .where(Recommendation.id == recommendation_id)
                .values(status="EXECUTED")
            )

        # 7. Audit Log Entry
        await audit_service.log_event(
            db=db,
            organization_id=organization_id,
            action_type=action_type,
            resource_type="campaign",
            resource_id=campaign_id,
            actor_email=actor_email,
            actor_role=actor_role,
            before_state=before_state,
            after_state=after_state,
            reason=f"{reason} | {provider_resp.get('message', '')}",
            pipeline_run_id=pipeline_run_id,
        )

        await db.commit()
        await db.refresh(action)
        return True, action, provider_resp.get("message", "Success")


action_executor = ActionExecutor()
