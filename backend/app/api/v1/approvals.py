import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.database import get_db
from app.models.entities import Approval, Campaign, Recommendation, User
from app.schemas.domain import ApprovalActionRequest, ApprovalResponse
from app.services.action_executor import action_executor
from app.services.audit_service import audit_service

router = APIRouter(prefix="/approvals", tags=["Approval Center"])


@router.get("", response_model=List[ApprovalResponse])
async def list_approvals(
    response: Response,
    status: Optional[str] = Query(None, description="Filter status (PENDING, APPROVED, REJECTED, EDITED, DEFERRED)"),
    limit: int = Query(200, ge=1, le=500),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List approval requests for Human-in-the-Loop decision making."""
    # Count pending approvals for accurate badge tracking
    pending_count_res = await db.execute(
        select(func.count(Approval.id)).where(
            Approval.organization_id == current_user.organization_id,
            Approval.status == "PENDING"
        )
    )
    total_pending = pending_count_res.scalar_one() or 0
    response.headers["X-Total-Pending-Count"] = str(total_pending)

    query = (
        select(
            Approval,
            Campaign.name.label("campaign_name"),
            Campaign.platform.label("platform"),
            Campaign.daily_budget.label("current_budget"),
            Recommendation.change_percent,
            Recommendation.confidence,
            Recommendation.risk_level,
            Recommendation.reason,
        )
        .join(Campaign, Approval.campaign_id == Campaign.id)
        .join(Recommendation, Approval.recommendation_id == Recommendation.id)
        .where(Approval.organization_id == current_user.organization_id)
    )

    if status:
        query = query.where(Approval.status == status.upper())
    else:
        query = query.where(Approval.status == "PENDING")

    query = query.order_by(Approval.created_at.desc()).offset(offset).limit(limit)
    result = await db.execute(query)
    rows = result.all()

    items = []
    for app, camp_name, platform, curr_bud, chg_pct, conf, risk, reason in rows:
        item = ApprovalResponse.model_validate(app)
        item.campaign_name = camp_name
        item.platform = platform
        item.current_budget = curr_bud
        item.change_percent = chg_pct
        item.confidence = conf
        item.risk_level = risk
        item.reason = reason
        items.append(item)

    return items


@router.post("/{approval_id}/action", response_model=ApprovalResponse)
async def process_approval_action(
    approval_id: str,
    payload: ApprovalActionRequest,
    current_user: User = Depends(require_permission(Permission.APPROVAL_EXECUTE)),
    db: AsyncSession = Depends(get_db),
):
    """
    Process Human-in-the-loop decision: APPROVE, REJECT, EDIT, DEFER.
    If approved or edited, triggers idempotent execution layer.
    """
    result = await db.execute(
        select(Approval).where(
            Approval.id == approval_id,
            Approval.organization_id == current_user.organization_id
        )
    )
    approval = result.scalar_one_or_none()
    if not approval:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Approval request not found.")

    if approval.status != "PENDING":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Approval is already resolved with status '{approval.status}'."
        )

    now = datetime.datetime.now(datetime.timezone.utc)
    approval.reviewed_by_user_id = current_user.id
    approval.reviewed_at = now
    approval.review_notes = payload.review_notes

    rec_res = await db.execute(
        select(Recommendation).where(Recommendation.id == approval.recommendation_id)
    )
    recommendation = rec_res.scalar_one_or_none()

    if payload.action == "APPROVE":
        approval.status = "APPROVED"
        approval.approved_budget = approval.requested_budget

        # Execute budget change via Action Executor
        success, action, msg = await action_executor.execute_budget_change(
            db=db,
            organization_id=current_user.organization_id,
            campaign_id=approval.campaign_id,
            new_budget=approval.requested_budget,
            reason=f"HUMAN_APPROVED by {current_user.email}: {payload.review_notes or 'Approved without comment'}",
            executed_by="HUMAN_APPROVAL",
            recommendation_id=approval.recommendation_id,
            approval_id=approval.id,
            actor_email=current_user.email,
            actor_role=current_user.role,
        )
        if not success:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=msg)

    elif payload.action == "EDIT":
        if not payload.edited_budget or payload.edited_budget <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Valid edited budget amount required for EDIT action."
            )
        approval.status = "EDITED"
        approval.approved_budget = payload.edited_budget

        success, action, msg = await action_executor.execute_budget_change(
            db=db,
            organization_id=current_user.organization_id,
            campaign_id=approval.campaign_id,
            new_budget=payload.edited_budget,
            reason=f"HUMAN_EDITED by {current_user.email}: Set to {payload.edited_budget} ({payload.review_notes or ''})",
            executed_by="HUMAN_APPROVAL",
            recommendation_id=approval.recommendation_id,
            approval_id=approval.id,
            actor_email=current_user.email,
            actor_role=current_user.role,
        )
        if not success:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=msg)

    elif payload.action == "REJECT":
        approval.status = "REJECTED"
        if recommendation:
            recommendation.status = "REJECTED"
        await audit_service.log_event(
            db=db,
            organization_id=current_user.organization_id,
            action_type="APPROVAL_REJECTED",
            resource_type="approval",
            resource_id=approval.id,
            actor_email=current_user.email,
            actor_role=current_user.role,
            reason=payload.review_notes or "Rejected by marketing manager",
        )

    elif payload.action == "DEFER":
        approval.status = "DEFERRED"
        if recommendation:
            recommendation.status = "DEFERRED"

    await db.commit()
    await db.refresh(approval)
    res_item = ApprovalResponse.model_validate(approval)
    if recommendation:
        res_item.change_percent = recommendation.change_percent
        res_item.confidence = recommendation.confidence
        res_item.risk_level = recommendation.risk_level
        res_item.reason = recommendation.reason
    camp_res = await db.execute(select(Campaign).where(Campaign.id == approval.campaign_id))
    camp = camp_res.scalar_one_or_none()
    if camp:
        res_item.campaign_name = camp.name
        res_item.platform = camp.platform
        res_item.current_budget = camp.daily_budget
    return res_item
