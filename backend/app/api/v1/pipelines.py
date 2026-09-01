import os
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.entities import PipelineTrace, User
from app.rocketride.observability import observability_collector
from app.rocketride.pipeline_runner import pipeline_runner
from app.schemas.domain import PipelineTraceResponse

router = APIRouter(prefix="/pipelines", tags=["RocketRide Pipelines"])


@router.get("/traces", response_model=List[PipelineTraceResponse])
async def list_pipeline_traces(
    limit: int = Query(25, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List recent RocketRide pipeline execution traces."""
    return await observability_collector.get_recent_traces(
        db=db,
        organization_id=current_user.organization_id,
        limit=limit
    )


@router.post("/run/{pipeline_name}", response_model=PipelineTraceResponse)
async def run_pipeline_manual(
    pipeline_name: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Trigger manual execution of a specific RocketRide .pipe pipeline."""
    allowed_pipes = [
        "campaign_ingestion.pipe",
        "campaign_analysis.pipe",
        "optimization.pipe",
        "creative_intelligence.pipe",
        "weekly_report.pipe",
        "anomaly_detection.pipe",
    ]

    filename = pipeline_name if pipeline_name.endswith(".pipe") else f"{pipeline_name}.pipe"
    if filename not in allowed_pipes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown pipeline '{filename}'. Supported pipelines: {allowed_pipes}"
        )

    trace = await pipeline_runner.run_pipeline(
        db=db,
        pipeline_filename=filename,
        input_data={"records_count": 1, "trigger": "manual_dashboard"},
        organization_id=current_user.organization_id,
    )
    return trace
