from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.entities import CampaignMemory, User
from app.schemas.domain import CampaignMemoryResponse

router = APIRouter(prefix="/memory", tags=["Campaign Memory"])


@router.get("", response_model=List[CampaignMemoryResponse])
async def list_campaign_memory(
    topic: Optional[str] = Query(None, description="Filter by topic (AUDIENCE, CREATIVE, BUDGET_ELASTICITY, SEASONALITY)"),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List persistent campaign memory and historical learnings."""
    query = select(CampaignMemory).where(CampaignMemory.organization_id == current_user.organization_id)
    if topic:
        query = query.where(CampaignMemory.topic.ilike(f"%{topic}%"))
    query = query.order_by(CampaignMemory.verified_count.desc(), CampaignMemory.created_at.desc()).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())
