from typing import Any, Dict, List
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import PipelineTrace


class ObservabilityCollector:
    """Aggregates RocketRide pipeline metrics, latency, token usage, and costs."""

    @staticmethod
    async def get_metrics_summary(db: AsyncSession, organization_id: str) -> Dict[str, Any]:
        result = await db.execute(
            select(
                func.count(PipelineTrace.id).label("total_runs"),
                func.sum(PipelineTrace.records_processed).label("total_records"),
                func.sum(PipelineTrace.llm_calls_count).label("total_llm_calls"),
                func.sum(PipelineTrace.estimated_tokens).label("total_tokens"),
                func.avg(PipelineTrace.duration_ms).label("avg_duration_ms"),
            ).where(PipelineTrace.organization_id == organization_id)
        )
        row = result.one()

        return {
            "total_pipeline_runs": row.total_runs or 0,
            "total_records_processed": row.total_records or 0,
            "total_llm_calls": row.total_llm_calls or 0,
            "total_tokens_consumed": row.total_tokens or 0,
            "avg_latency_ms": round(row.avg_duration_ms or 0, 1),
            "estimated_cost_usd": 0.00,  # Zero cost for local Ollama
            "cost_status": "Local Ollama Inference (No external API cost)",
        }

    @staticmethod
    async def get_recent_traces(
        db: AsyncSession,
        organization_id: str,
        limit: int = 25
    ) -> List[PipelineTrace]:
        result = await db.execute(
            select(PipelineTrace)
            .where(PipelineTrace.organization_id == organization_id)
            .order_by(PipelineTrace.started_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())


observability_collector = ObservabilityCollector()
