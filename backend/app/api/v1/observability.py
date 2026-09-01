from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.entities import User
from app.rocketride.observability import observability_collector

router = APIRouter(prefix="/observability", tags=["Observability & Costs"])


@router.get("/metrics", response_model=Dict[str, Any])
async def get_observability_metrics(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve telemetry metrics, latency, token consumption, and cost estimates."""
    return await observability_collector.get_metrics_summary(
        db=db,
        organization_id=current_user.organization_id
    )
