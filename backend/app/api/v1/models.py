from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.agents.model_manager import model_manager
from app.auth.dependencies import get_current_active_user, require_permission
from app.auth.rbac import Permission
from app.models.entities import User

router = APIRouter(prefix="/models", tags=["AI Models & Multi-Model Hub"])


class ModelSelectionRequest(BaseModel):
    agent_id: str
    model_id: str


@router.get("")
async def get_models_overview(
    current_user: User = Depends(get_current_active_user),
) -> Dict[str, Any]:
    """
    Get Multi-Model configuration status.
    Returns discovered local Ollama models, agent-to-model assignments,
    and confirms Zero-API-Key local operation.
    """
    # Trigger auto-probe if not probed recently
    await model_manager.probe_ollama_runtime()
    return model_manager.get_status_overview()


@router.post("/test-connection")
async def test_ollama_connection(
    current_user: User = Depends(get_current_active_user),
) -> Dict[str, Any]:
    """
    Test live connectivity to local Ollama runtime (http://localhost:11434).
    Scans for local installed models with zero API keys required.
    """
    result = await model_manager.probe_ollama_runtime()
    return result


@router.post("/select")
async def select_agent_model(
    payload: ModelSelectionRequest,
    current_user: User = Depends(require_permission(Permission.ORG_SETTINGS)),
) -> Dict[str, Any]:
    """
    Assign a local model or deterministic heuristic engine to a specialist agent.
    Requires Admin/Owner permission.
    """
    valid_agents = [
        "performance_analyst",
        "budget_optimizer",
        "brand_safety",
        "creative_strategist",
        "anomaly_agent",
        "reporting_agent",
    ]

    if payload.agent_id not in valid_agents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid agent_id. Must be one of: {', '.join(valid_agents)}"
        )

    model_manager.set_assigned_model(payload.agent_id, payload.model_id)

    return {
        "status": "SUCCESS",
        "agent_id": payload.agent_id,
        "assigned_model": payload.model_id,
        "message": f"Successfully assigned {payload.model_id} to {payload.agent_id}.",
        "overview": model_manager.get_status_overview(),
    }
