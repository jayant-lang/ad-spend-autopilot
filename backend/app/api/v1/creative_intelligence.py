from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.brand_safety import brand_safety_agent
from app.agents.creative_strategist import creative_strategist
from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.database import get_db
from app.models.entities import Creative, User
from app.schemas.domain import (
    BrandSafetyAuditResponse,
    CreativeBriefRequest,
    CreativeBriefResponse,
    CreativeResponse,
)

router = APIRouter(prefix="/creative", tags=["Creative Intelligence"])


@router.get("/all", response_model=List[CreativeResponse])
async def list_creatives(
    status_filter: Optional[str] = Query(None, description="Filter by status (APPROVED, REJECTED_BRAND_SAFETY)"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List all analyzed creatives with brand safety ratings and historical ROAS."""
    query = select(Creative).where(Creative.organization_id == current_user.organization_id)
    if status_filter:
        query = query.where(Creative.status == status_filter.upper())
    query = query.order_by(Creative.created_at.desc())
    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("/generate-brief", response_model=CreativeBriefResponse)
async def generate_creative_brief(
    payload: CreativeBriefRequest,
    current_user: User = Depends(require_permission(Permission.CREATIVE_GENERATE)),
    db: AsyncSession = Depends(get_db),
):
    """
    Generate high-converting creative briefs based on historical winning patterns
    via RocketRide creative_intelligence.pipe and Creative Strategist Agent.
    """
    # Fetch historical winning creatives for context
    win_res = await db.execute(
        select(Creative)
        .where(
            Creative.organization_id == current_user.organization_id,
            Creative.status == "APPROVED"
        )
        .order_by(Creative.historical_roas.desc())
        .limit(5)
    )
    winning_creatives = [
        {"headline": c.headline, "format": c.format, "roas": c.historical_roas}
        for c in win_res.scalars().all()
    ]

    brief = await creative_strategist.generate_brief(
        campaign_id=payload.campaign_id,
        objective=payload.objective,
        target_audience=payload.target_audience,
        winning_creatives=winning_creatives,
        value_propositions=payload.key_value_propositions or ["Autonomous ROI optimization", "Zero manual budget panic"],
    )
    return brief


@router.post("/audit")
async def audit_copy_brand_safety(
    headline: str,
    description: str,
    call_to_action: str = "Shop Now",
    current_user: User = Depends(get_current_active_user),
):
    """Audit advertising copy against brand safety and platform policies."""
    audit_res = await brand_safety_agent.audit_text(headline, description, call_to_action)
    return audit_res
