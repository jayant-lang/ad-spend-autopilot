from fastapi import APIRouter

from app.api.v1.actions import router as actions_router
from app.api.v1.approvals import router as approvals_router
from app.api.v1.audit import router as audit_router
from app.api.v1.auth import router as auth_router
from app.api.v1.campaigns import router as campaigns_router
from app.api.v1.creative_intelligence import router as creative_router
from app.api.v1.health import router as health_router
from app.api.v1.kill_switch import router as kill_switch_router
from app.api.v1.memory import router as memory_router
from app.api.v1.models import router as models_router
from app.api.v1.observability import router as observability_router
from app.api.v1.pipelines import router as pipelines_router
from app.api.v1.recommendations import router as recommendations_router
from app.api.v1.reports import router as reports_router
from app.api.v1.rules import router as rules_router

api_v1_router = APIRouter(prefix="/api/v1")

api_v1_router.include_router(auth_router)
api_v1_router.include_router(campaigns_router)
api_v1_router.include_router(recommendations_router)
api_v1_router.include_router(approvals_router)
api_v1_router.include_router(actions_router)
api_v1_router.include_router(rules_router)
api_v1_router.include_router(creative_router)
api_v1_router.include_router(reports_router)
api_v1_router.include_router(memory_router)
api_v1_router.include_router(audit_router)
api_v1_router.include_router(kill_switch_router)
api_v1_router.include_router(pipelines_router)
api_v1_router.include_router(observability_router)
api_v1_router.include_router(models_router)
api_v1_router.include_router(health_router)
