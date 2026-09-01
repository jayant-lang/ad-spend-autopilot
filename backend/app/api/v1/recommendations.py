from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.database import get_db
from app.models.entities import Campaign, Recommendation, User
from app.schemas.domain import RecommendationResponse
from app.services.batch_service import batch_optimization_service

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.get("", response_model=List[RecommendationResponse])
async def list_recommendations(
    status: Optional[str] = Query(None, description="Filter by status (PENDING, APPROVED, REJECTED, EXECUTED)"),
    risk_level: Optional[str] = Query(None, description="Filter by risk (LOW, MEDIUM, HIGH)"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List AI generated optimization recommendations."""
    query = (
        select(Recommendation, Campaign.name.label("campaign_name"), Campaign.platform.label("platform"))
        .join(Campaign, Recommendation.campaign_id == Campaign.id)
        .where(Recommendation.organization_id == current_user.organization_id)
    )

    if status:
        query = query.where(Recommendation.status == status.upper())
    if risk_level:
        query = query.where(Recommendation.risk_level == risk_level.upper())

    query = query.order_by(Recommendation.created_at.desc()).offset(offset).limit(limit)
    result = await db.execute(query)
    rows = result.all()

    items = []
    for rec, camp_name, platform in rows:
        item = RecommendationResponse.model_validate(rec)
        item.campaign_name = camp_name
        item.platform = platform
        items.append(item)

    return items


@router.post("/generate")
async def trigger_optimization_cycle(
    current_user: User = Depends(require_permission(Permission.RECOMMENDATION_GENERATE)),
    db: AsyncSession = Depends(get_db),
):
    """
    Trigger the RocketRide Multi-Agent Autonomous Optimization Cycle.
    Ingests active campaign metrics, runs Performance Analyst & Budget Optimizer,
    applies Deterministic Policy validation, executes low-risk adjustments in DRY RUN / LIVE mode,
    and routes high-risk changes to the Human Approval Center.
    """
    result = await batch_optimization_service.run_optimization_cycle(
        db=db,
        organization_id=current_user.organization_id,
        actor_email=current_user.email,
        actor_role=current_user.role,
    )
    return result
