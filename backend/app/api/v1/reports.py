from typing import List
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.database import get_db
from app.models.entities import Report, User
from app.schemas.domain import ReportGenerateRequest, ReportResponse
from app.services.report_service import report_service

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("", response_model=List[ReportResponse])
async def list_reports(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List historical executive and attribution reports."""
    result = await db.execute(
        select(Report)
        .where(Report.organization_id == current_user.organization_id)
        .order_by(Report.created_at.desc())
    )
    return list(result.scalars().all())


@router.post("/generate", response_model=ReportResponse)
async def generate_report(
    payload: ReportGenerateRequest,
    current_user: User = Depends(require_permission(Permission.REPORT_GENERATE)),
    db: AsyncSession = Depends(get_db),
):
    """Generate a fresh weekly attribution report using RocketRide weekly_report.pipe."""
    report = await report_service.generate_weekly_report(
        db=db,
        organization_id=current_user.organization_id,
        days_back=payload.days_back or 7,
    )
    return report


@router.get("/{report_id}/pdf")
async def download_report_pdf(
    report_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Download executive report as PDF document."""
    result = await db.execute(
        select(Report).where(
            Report.id == report_id,
            Report.organization_id == current_user.organization_id
        )
    )
    report = result.scalar_one_or_none()
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found.")

    pdf_bytes = report_service.generate_pdf(report)
    filename = f"report_{report.period_start}_{report.period_end}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@router.get("/{report_id}/csv")
async def download_report_csv(
    report_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Download observed report metrics as CSV."""
    result = await db.execute(
        select(Report).where(
            Report.id == report_id,
            Report.organization_id == current_user.organization_id
        )
    )
    report = result.scalar_one_or_none()
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found.")

    csv_str = report_service.generate_csv(report)
    filename = f"report_{report.period_start}_{report.period_end}.csv"

    return Response(
        content=csv_str,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )
