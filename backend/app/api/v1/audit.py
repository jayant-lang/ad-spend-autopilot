from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.database import get_db
from app.models.entities import AuditLog, User
from app.schemas.domain import AuditLogResponse

router = APIRouter(prefix="/audit-logs", tags=["Audit Trail"])


@router.get("", response_model=List[AuditLogResponse])
async def list_audit_logs(
    resource_type: Optional[str] = Query(None, description="Filter by resource (campaign, approval, rule, organization)"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(require_permission(Permission.AUDIT_VIEW)),
    db: AsyncSession = Depends(get_db),
):
    """List immutable audit log events."""
    query = (
        select(AuditLog)
        .where(AuditLog.organization_id == current_user.organization_id)
    )
    if resource_type:
        query = query.where(AuditLog.resource_type == resource_type.lower())

    query = query.order_by(AuditLog.created_at.desc()).offset(offset).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())
