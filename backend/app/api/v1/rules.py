from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.database import get_db
from app.models.entities import AutomationRule, User
from app.schemas.domain import AutomationRuleCreate, AutomationRuleResponse, AutomationRuleUpdate

router = APIRouter(prefix="/rules", tags=["Automation Rules"])


@router.get("", response_model=List[AutomationRuleResponse])
async def list_rules(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List deterministic policy guardrails and automation rules."""
    result = await db.execute(
        select(AutomationRule).where(AutomationRule.organization_id == current_user.organization_id)
    )
    return list(result.scalars().all())


@router.post("", response_model=AutomationRuleResponse)
async def create_rule(
    payload: AutomationRuleCreate,
    current_user: User = Depends(require_permission(Permission.RULE_MANAGE)),
    db: AsyncSession = Depends(get_db),
):
    """Create a custom deterministic automation rule."""
    rule = AutomationRule(
        organization_id=current_user.organization_id,
        name=payload.name,
        is_active=payload.is_active,
        max_budget_increase_percent=payload.max_budget_increase_percent,
        max_budget_decrease_percent=payload.max_budget_decrease_percent,
        max_daily_budget=payload.max_daily_budget,
        min_confidence=payload.min_confidence,
        min_conversions=payload.min_conversions,
        cooldown_hours=payload.cooldown_hours,
        conditions=payload.conditions,
    )
    db.add(rule)
    await db.commit()
    await db.refresh(rule)
    return rule


@router.patch("/{rule_id}", response_model=AutomationRuleResponse)
async def update_rule(
    rule_id: str,
    payload: AutomationRuleUpdate,
    current_user: User = Depends(require_permission(Permission.RULE_MANAGE)),
    db: AsyncSession = Depends(get_db),
):
    """Update policy limits and automation rule parameters."""
    result = await db.execute(
        select(AutomationRule).where(
            AutomationRule.id == rule_id,
            AutomationRule.organization_id == current_user.organization_id
        )
    )
    rule = result.scalar_one_or_none()
    if not rule:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Automation rule not found.")

    update_data = payload.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(rule, k, v)

    await db.commit()
    await db.refresh(rule)
    return rule
