import datetime
import httpx
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.rocketride.client_bridge import rocketride_bridge
from app.schemas.domain import HealthCheckResponse

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", response_model=HealthCheckResponse)
@router.get("/ready", response_model=HealthCheckResponse)
async def check_health(db: AsyncSession = Depends(get_db)):
    """Health check validating database, RocketRide, and Ollama connections."""
    # Check Database
    db_connected = False
    try:
        await db.execute(text("SELECT 1"))
        db_connected = True
    except Exception:
        db_connected = False

    # Check Ollama
    ollama_connected = False
    try:
        async with httpx.AsyncClient(timeout=1.5) as client:
            resp = await client.get(f"{settings.OLLAMA_BASE_URL}/api/version")
            ollama_connected = (resp.status_code == 200)
    except Exception:
        ollama_connected = False

    # Check RocketRide
    rocketride_connected = rocketride_bridge.is_connected

    status_str = "HEALTHY" if db_connected else "DEGRADED"

    return HealthCheckResponse(
        status=status_str,
        environment=settings.APP_ENV,
        execution_mode=settings.AD_EXECUTION_MODE,
        database_connected=db_connected,
        rocketride_connected=rocketride_connected,
        ollama_connected=ollama_connected,
        ollama_model=settings.OLLAMA_MODEL,
        version="1.0.0",
        timestamp=datetime.datetime.now(datetime.timezone.utc),
    )
