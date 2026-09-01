from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.database import get_db
from app.models.entities import Action, Campaign, Organization, User
from app.policy.kill_switch import KillSwitchManager
from app.schemas.domain import KillSwitchStatusResponse, KillSwitchToggleRequest
from app.services.audit_service import audit_service

router = APIRouter(prefix="/kill-switch", tags=["Emergency Kill Switch"])


@router.get("/status", response_model=KillSwitchStatusResponse)
async def get_kill_switch_status(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve the multi-tier emergency kill switch status."""
    org_res = await db.execute(
        select(Organization.kill_switch_enabled).where(Organization.id == current_user.organization_id)
    )
    org_ks = org_res.scalar_one_or_none() or False

    cmp_res = await db.execute(
        select(Campaign.id).where(
            Campaign.organization_id == current_user.organization_id,
            Campaign.kill_switch_enabled == True
        )
    )
    active_campaign_ks = [str(r[0]) for r in cmp_res.all()]

    locked_actions_res = await db.execute(
        select(func.count(Action.id)).where(
            Action.organization_id == current_user.organization_id,
            Action.execution_status.in_(["BLOCKED_KILL_SWITCH", "BLOCKED_POLICY"])
        )
    )
    locked_count = locked_actions_res.scalar_one()

    is_global = KillSwitchManager.get_global_kill_switch()
    status_msg = "AUTONOMOUS OPERATIONS ACTIVE"
    if is_global:
        status_msg = "EMERGENCY STOP: Global Kill Switch Engaged"
    elif org_ks:
        status_msg = "EMERGENCY STOP: Organization Kill Switch Engaged"
    elif active_campaign_ks:
        status_msg = f"Partial Kill Switch: {len(active_campaign_ks)} campaigns suspended"

    return KillSwitchStatusResponse(
        global_kill_switch=is_global,
        organization_kill_switch=org_ks,
        active_campaign_kill_switches=active_campaign_ks,
        locked_actions_count=locked_count,
        message=status_msg,
    )


@router.post("/toggle", response_model=KillSwitchStatusResponse)
async def toggle_kill_switch(
    payload: KillSwitchToggleRequest,
    current_user: User = Depends(require_permission(Permission.KILL_SWITCH_TOGGLE)),
    db: AsyncSession = Depends(get_db),
):
    """
    Engage or disengage emergency kill switch.
    When engaged, NO automated budget modifications or status changes can execute.
    """
    if payload.level == "ORGANIZATION":
        await KillSwitchManager.set_organization_kill_switch(
            db=db,
            organization_id=current_user.organization_id,
            enabled=payload.enabled
        )
        action_name = "KILL_SWITCH_ENGAGED" if payload.enabled else "KILL_SWITCH_DISENGAGED"
    elif payload.level == "CAMPAIGN":
        if not payload.campaign_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="campaign_id is required when toggling campaign-level kill switch."
            )
        await KillSwitchManager.set_campaign_kill_switch(
            db=db,
            organization_id=current_user.organization_id,
            campaign_id=payload.campaign_id,
            enabled=payload.enabled
        )
        action_name = f"CAMPAIGN_KILL_SWITCH_{'ENGAGED' if payload.enabled else 'DISENGAGED'}"

    # Log to audit trail
    await audit_service.log_event(
        db=db,
        organization_id=current_user.organization_id,
        action_type=action_name,
        resource_type="kill_switch",
        resource_id=payload.campaign_id or current_user.organization_id,
        actor_email=current_user.email,
        actor_role=current_user.role,
        reason=payload.reason,
    )

    return await get_kill_switch_status(current_user=current_user, db=db)
