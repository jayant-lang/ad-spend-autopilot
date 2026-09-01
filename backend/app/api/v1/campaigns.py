import datetime
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.database import get_db
from app.models.entities import Campaign, CampaignMetric, User
from app.schemas.domain import (
    CampaignCreate,
    CampaignDetailResponse,
    CampaignMetricResponse,
    CampaignResponse,
    CampaignUpdate,
)
from app.services.ingestion_service import ingestion_service

router = APIRouter(prefix="/campaigns", tags=["Campaigns"])


@router.get("", response_model=List[CampaignResponse])
async def list_campaigns(
    platform: Optional[str] = Query(None, description="Filter by platform (meta, google, tiktok, linkedin)"),
    status: Optional[str] = Query(None, description="Filter by status (ACTIVE, PAUSED)"),
    performance_status: Optional[str] = Query(None, description="Filter by performance status (WINNING, STABLE, UNDERPERFORMING, ANOMALY)"),
    search: Optional[str] = Query(None, description="Search campaign name"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List tenant campaigns with performance aggregations."""
    query = select(Campaign).where(Campaign.organization_id == current_user.organization_id)

    if platform:
        query = query.where(Campaign.platform == platform.lower())
    if status:
        query = query.where(Campaign.status == status.upper())
    if performance_status:
        query = query.where(Campaign.performance_status == performance_status.upper())
    if search:
        query = query.where(Campaign.name.ilike(f"%{search}%"))

    query = query.order_by(Campaign.created_at.desc()).offset(offset).limit(limit)
    result = await db.execute(query)
    campaigns = list(result.scalars().all())

    # Attach aggregated recent 7d metrics
    response_items = []
    seven_days_ago = datetime.date.today() - datetime.timedelta(days=7)

    for c in campaigns:
        m_res = await db.execute(
            select(
                func.sum(CampaignMetric.spend).label("spend"),
                func.sum(CampaignMetric.revenue).label("revenue"),
                func.sum(CampaignMetric.conversions).label("conversions"),
            ).where(
                CampaignMetric.campaign_id == c.id,
                CampaignMetric.date >= seven_days_ago
            )
        )
        m_row = m_res.one()
        spend = float(m_row.spend or 0.0)
        revenue = float(m_row.revenue or 0.0)
        conversions = int(m_row.conversions or 0)
        roas = (revenue / spend) if spend > 0 else 0.0
        cpa = (spend / conversions) if conversions > 0 else spend

        resp_obj = CampaignResponse.model_validate(c)
        resp_obj.spend_7d = round(spend, 2)
        resp_obj.roas_7d = round(roas, 2)
        resp_obj.cpa_7d = round(cpa, 2)
        resp_obj.conversions_7d = conversions
        response_items.append(resp_obj)

    return response_items


@router.get("/{campaign_id}", response_model=CampaignDetailResponse)
async def get_campaign(
    campaign_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get single campaign details including historical metric timeline."""
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.organization_id == current_user.organization_id
        )
    )
    campaign = result.scalar_one_or_none()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found.")

    # Fetch metrics
    metrics_res = await db.execute(
        select(CampaignMetric)
        .where(CampaignMetric.campaign_id == campaign_id)
        .order_by(CampaignMetric.date.asc())
    )
    metrics = list(metrics_res.scalars().all())

    resp = CampaignDetailResponse.model_validate(campaign)
    resp.metrics = [CampaignMetricResponse.model_validate(m) for m in metrics]

    if metrics:
        total_spend = sum(m.spend for m in metrics)
        total_rev = sum(m.revenue for m in metrics)
        total_conv = sum(m.conversions for m in metrics)
        resp.spend_7d = round(total_spend, 2)
        resp.roas_7d = round(total_rev / total_spend, 2) if total_spend > 0 else 0.0
        resp.cpa_7d = round(total_spend / total_conv, 2) if total_conv > 0 else 0.0
        resp.conversions_7d = total_conv

    return resp


@router.post("", response_model=CampaignResponse)
async def create_campaign(
    payload: CampaignCreate,
    current_user: User = Depends(require_permission(Permission.CAMPAIGN_CREATE)),
    db: AsyncSession = Depends(get_db),
):
    """Create a new campaign."""
    campaign = Campaign(
        organization_id=current_user.organization_id,
        external_id=payload.external_id or f"{payload.platform[:3]}_cmp_{uuid.uuid4().hex[:6]}",
        name=payload.name,
        platform=payload.platform,
        status="ACTIVE",
        objective=payload.objective,
        daily_budget=payload.daily_budget,
        target_cpa=payload.target_cpa,
        target_roas=payload.target_roas,
        currency=payload.currency,
        performance_status="STABLE",
    )
    db.add(campaign)
    await db.commit()
    await db.refresh(campaign)
    return CampaignResponse.model_validate(campaign)


@router.patch("/{campaign_id}", response_model=CampaignResponse)
async def update_campaign(
    campaign_id: str,
    payload: CampaignUpdate,
    current_user: User = Depends(require_permission(Permission.CAMPAIGN_UPDATE)),
    db: AsyncSession = Depends(get_db),
):
    """Update campaign parameters."""
    result = await db.execute(
        select(Campaign).where(
            Campaign.id == campaign_id,
            Campaign.organization_id == current_user.organization_id
        )
    )
    campaign = result.scalar_one_or_none()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found.")

    update_data = payload.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(campaign, field, val)

    await db.commit()
    await db.refresh(campaign)
    return CampaignResponse.model_validate(campaign)


@router.post("/import")
async def import_campaigns(
    file: UploadFile = File(...),
    current_user: User = Depends(require_permission(Permission.CAMPAIGN_IMPORT)),
    db: AsyncSession = Depends(get_db),
):
    """Import campaign batch via CSV upload using RocketRide campaign_ingestion.pipe."""
    content_bytes = await file.read()
    content_str = content_bytes.decode("utf-8", errors="ignore")

    records, errors = ingestion_service.parse_csv_content(content_str)
    if errors and not records:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"errors": errors}
        )

    import_result = await ingestion_service.import_batch(
        db=db,
        organization_id=current_user.organization_id,
        campaigns_data=records
    )

    return {
        "status": "SUCCESS",
        "imported_records": import_result["imported_count"],
        "pipeline_task_token": import_result["pipeline_task_token"],
        "validation_warnings": errors,
    }
