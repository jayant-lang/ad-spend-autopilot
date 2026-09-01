from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.entities import Action, Campaign, User
from app.schemas.domain import ActionResponse

router = APIRouter(prefix="/actions", tags=["Actions"])


@router.get("", response_model=List[ActionResponse])
async def list_actions(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List immutable action execution logs."""
    query = (
        select(Action, Campaign.name.label("campaign_name"))
        .outerjoin(Campaign, Action.campaign_id == Campaign.id)
        .where(Action.organization_id == current_user.organization_id)
        .order_by(Action.executed_at.desc())
        .offset(offset)
        .limit(limit)
    )
    result = await db.execute(query)
    rows = result.all()

    items = []
    for act, camp_name in rows:
        item = ActionResponse.model_validate(act)
        item.campaign_name = camp_name
        items.append(item)

    return items
