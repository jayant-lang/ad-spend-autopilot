import datetime
from typing import Any, Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import AuditLog


class AuditService:
    """Immutable audit trail logger for compliance and security."""

    @staticmethod
    async def log_event(
        db: AsyncSession,
        organization_id: str,
        action_type: str,
        resource_type: str,
        reason: str,
        actor_id: Optional[str] = None,
        actor_email: str = "system@adspendautopilot.io",
        actor_role: str = "SYSTEM",
        resource_id: Optional[str] = None,
        before_state: Optional[Dict[str, Any]] = None,
        after_state: Optional[Dict[str, Any]] = None,
        ip_address: Optional[str] = None,
        request_id: Optional[str] = None,
        pipeline_run_id: Optional[str] = None
    ) -> AuditLog:
        audit = AuditLog(
            organization_id=organization_id,
            actor_id=actor_id,
            actor_email=actor_email,
            actor_role=actor_role,
            action_type=action_type,
            resource_type=resource_type,
            resource_id=resource_id,
            before_state=before_state,
            after_state=after_state,
            reason=reason,
            ip_address=ip_address,
            request_id=request_id,
            pipeline_run_id=pipeline_run_id,
        )
        db.add(audit)
        await db.commit()
        await db.refresh(audit)
        return audit


audit_service = AuditService()
