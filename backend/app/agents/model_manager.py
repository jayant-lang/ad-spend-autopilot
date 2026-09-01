import asyncio
import datetime
import json
import logging
from typing import Any, Dict, List, Optional
import httpx
from pydantic import BaseModel

from app.config import settings

logger = logging.getLogger(__name__)


class ModelInfo(BaseModel):
    id: str
    name: str
    provider: str  # "ollama_local" | "local_heuristic" | "cloud_custom"
    size_param: Optional[str] = None
    description: str
    is_available: bool = True
    requires_api_key: bool = False


class AgentModelAssignment(BaseModel):
    agent_id: str
    agent_name: str
    current_model: str
    provider: str
    fallback_model: str = "deterministic_expert_heuristic"


# Curated catalog of standard popular local models supported out-of-the-box via Ollama
SUPPORTED_LOCAL_MODELS: List[ModelInfo] = [
    ModelInfo(
        id="llama3.2:latest",
        name="Llama 3.2 (3B / 1B)",
        provider="ollama_local",
        size_param="3B",
        description="Meta's lightweight instruction-tuned model. Recommended for fast reasoning and structured outputs.",
        is_available=True,
        requires_api_key=False,
    ),
    ModelInfo(
        id="llama3.2:1b",
        name="Llama 3.2 (1B Ultra-Fast)",
        provider="ollama_local",
        size_param="1B",
        description="Ultra-low-latency local inference on consumer hardware with zero GPU requirements.",
        is_available=True,
        requires_api_key=False,
    ),
    ModelInfo(
        id="mistral:7b",
        name="Mistral 7B Instruct",
        provider="ollama_local",
        size_param="7B",
        description="High-performance general reasoning and creative ad angle synthesis.",
        is_available=True,
        requires_api_key=False,
    ),
    ModelInfo(
        id="qwen2.5-coder:7b",
        name="Qwen 2.5 Coder 7B",
        provider="ollama_local",
        size_param="7B",
        description="Alibaba's premier code & quantitative data reasoning model. Exceptional for marketing metric diagnostics and numerical calculations.",
        is_available=True,
        requires_api_key=False,
    ),
    ModelInfo(
        id="qwen2.5:7b",
        name="Qwen 2.5 (7B / 3B)",
        provider="ollama_local",
        size_param="7B",
        description="Exceptional JSON structured outputs and complex multi-step marketing calculations.",
        is_available=True,
        requires_api_key=False,
    ),
    ModelInfo(
        id="phi3:mini",
        name="Microsoft Phi-3 Mini (3.8B)",
        provider="ollama_local",
        size_param="3.8B",
        description="High reasoning density optimized for compliance auditing and policy enforcement.",
        is_available=True,
        requires_api_key=False,
    ),
    ModelInfo(
        id="gemma2:9b",
        name="Google Gemma 2 (9B / 2B)",
        provider="ollama_local",
        size_param="9B",
        description="Google's open-weights architecture with strong semantic understanding.",
        is_available=True,
        requires_api_key=False,
    ),
    ModelInfo(
        id="deepseek-r1:7b",
        name="DeepSeek R1 (7B / 1.5B)",
        provider="ollama_local",
        size_param="7B",
        description="Specialized chain-of-thought reasoning for budget headroom and anomaly diagnosis.",
        is_available=True,
        requires_api_key=False,
    ),
    ModelInfo(
        id="deterministic_expert_heuristic",
        name="Zero-Key Quantitative Heuristics Engine",
        provider="local_heuristic",
        size_param="In-Process",
        description="Built-in statistical, Wilson-score, and deterministic rule engine. 100% local, zero latency, no API key needed.",
        is_available=True,
        requires_api_key=False,
    ),
]


class MultiModelManager:
    """
    Central Multi-Model Registry & Dispatcher.
    Manages local Ollama model discovery, agent-to-model routing,
    connectivity probing, and zero-API-key guarantees.
    """

    def __init__(self):
        self.ollama_base_url = settings.OLLAMA_BASE_URL
        self.default_model = settings.OLLAMA_MODEL
        # Diverse specialized architecture defaults across agents
        self.agent_assignments: Dict[str, str] = {
            "performance_analyst": "qwen2.5-coder:7b",
            "budget_optimizer": "deepseek-r1:7b",
            "brand_safety": "phi3:mini",
            "creative_strategist": "mistral:7b",
            "anomaly_agent": "llama3.2:1b",
            "reporting_agent": "gemma2:9b",
        }
        self.discovered_ollama_models: List[str] = []
        self.last_probe_time: Optional[datetime.datetime] = None
        self.is_ollama_online: bool = False

    async def probe_ollama_runtime(self) -> Dict[str, Any]:
        """
        Probe local Ollama daemon at /api/tags to discover actively installed models.
        Does not require any external internet access or API keys.
        """
        start_time = datetime.datetime.now(datetime.timezone.utc)
        try:
            async with httpx.AsyncClient(timeout=2.0) as client:
                res = await client.get(f"{self.ollama_base_url}/api/tags")
                if res.status_code == 200:
                    data = res.json()
                    models = [m.get("name") for m in data.get("models", []) if m.get("name")]
                    self.discovered_ollama_models = models
                    self.is_ollama_online = True
                    self.last_probe_time = datetime.datetime.now(datetime.timezone.utc)

                    # Auto-bind detected specialized local models
                    for m in models:
                        m_lower = m.lower()
                        if "qwen2.5-coder" in m_lower or ("qwen" in m_lower and "coder" in m_lower):
                            self.agent_assignments["performance_analyst"] = m
                        elif "deepseek" in m_lower:
                            self.agent_assignments["budget_optimizer"] = m
                        elif "mistral" in m_lower:
                            self.agent_assignments["creative_strategist"] = m
                        elif "phi" in m_lower:
                            self.agent_assignments["brand_safety"] = m
                        elif "gemma" in m_lower:
                            self.agent_assignments["reporting_agent"] = m
                    latency_ms = int((datetime.datetime.now(datetime.timezone.utc) - start_time).total_seconds() * 1000)
                    return {
                        "online": True,
                        "base_url": self.ollama_base_url,
                        "latency_ms": latency_ms,
                        "installed_models_count": len(models),
                        "installed_models": models,
                        "zero_key_mode": True,
                        "message": f"Ollama local runtime connected with {len(models)} local models installed.",
                    }
        except Exception as e:
            logger.debug(f"Ollama local runtime probe: {e}")

        self.is_ollama_online = False
        self.last_probe_time = datetime.datetime.now(datetime.timezone.utc)
        return {
            "online": False,
            "base_url": self.ollama_base_url,
            "latency_ms": 0,
            "installed_models_count": 0,
            "installed_models": [],
            "zero_key_mode": True,
            "message": "Ollama local runtime is offline or standby. Running on built-in Zero-Key Specialist Heuristics Engine.",
        }

    def get_assigned_model(self, agent_id: str) -> str:
        """Get the model ID configured for a specific agent."""
        return self.agent_assignments.get(agent_id, self.default_model)

    def set_assigned_model(self, agent_id: str, model_id: str) -> bool:
        """Assign a specific model to an agent."""
        self.agent_assignments[agent_id] = model_id
        return True

    def get_catalog(self) -> List[ModelInfo]:
        """Return the combined list of discovered local models and supported catalog."""
        catalog = list(SUPPORTED_LOCAL_MODELS)
        # Add any extra models discovered in Ollama not already in standard catalog
        known_ids = {m.id for m in catalog}
        for disc in self.discovered_ollama_models:
            if disc not in known_ids:
                catalog.append(
                    ModelInfo(
                        id=disc,
                        name=f"Local {disc}",
                        provider="ollama_local",
                        size_param="Custom",
                        description=f"Locally installed Ollama model ({disc}).",
                        is_available=True,
                        requires_api_key=False,
                    )
                )
        return catalog

    def get_status_overview(self) -> Dict[str, Any]:
        """Return comprehensive status of multi-model configuration."""
        agent_names = {
            "performance_analyst": "Performance Analyst Agent",
            "budget_optimizer": "Budget Optimizer Agent",
            "brand_safety": "Brand Safety Auditor",
            "creative_strategist": "Creative Strategist Agent",
            "anomaly_agent": "Anomaly Sentinel Agent",
            "reporting_agent": "Attribution Reporting Agent",
        }

        assignments = []
        for aid, aname in agent_names.items():
            model_id = self.agent_assignments.get(aid, self.default_model)
            provider = "local_heuristic" if model_id == "deterministic_expert_heuristic" else "ollama_local"
            assignments.append(
                AgentModelAssignment(
                    agent_id=aid,
                    agent_name=aname,
                    current_model=model_id,
                    provider=provider,
                    fallback_model="deterministic_expert_heuristic",
                ).model_dump()
            )

        return {
            "zero_api_key_guarantee": True,
            "default_provider": "local_ollama_and_heuristics",
            "ollama_base_url": self.ollama_base_url,
            "ollama_online": self.is_ollama_online,
            "last_probe_time": self.last_probe_time.isoformat() if self.last_probe_time else None,
            "discovered_local_models": self.discovered_ollama_models,
            "agent_assignments": assignments,
            "available_models": [m.model_dump() for m in self.get_catalog()],
            "rocketride_orchestration_default": True,
        }


model_manager = MultiModelManager()
