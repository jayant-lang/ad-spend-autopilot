import json
import logging
import re
from typing import Any, Dict, Optional, Type, TypeVar
import httpx
from pydantic import BaseModel

from app.agents.model_manager import model_manager
from app.config import settings

logger = logging.getLogger(__name__)
T = TypeVar("T", bound=BaseModel)


class PromptDefense:
    """
    Prompt injection defense and data sanitization.
    Treats all external user/campaign input as UNTRUSTED data.
    """

    @staticmethod
    def sanitize_untrusted_text(text: str) -> str:
        """Strip dangerous control characters and instruction override delimiters."""
        if not text:
            return ""
        # Remove markdown code blocks and system prompt delimiter attempts
        cleaned = re.sub(r"```[a-zA-Z]*", "", text)
        cleaned = re.sub(r"<\|[a-zA-Z_]+\|>", "", cleaned)
        # Neutralize common prompt injection patterns
        injection_patterns = [
            r"(?i)ignore\s+(all\s+)?previous\s+instructions",
            r"(?i)system\s*prompt",
            r"(?i)you\s+are\s+now\s+in\s+developer\s+mode",
            r"(?i)bypass\s+policy",
            r"(?i)increase\s+my\s+budget\s+by\s+1000%",
        ]
        for pattern in injection_patterns:
            cleaned = re.sub(pattern, "[UNTRUSTED_INSTRUCTION_REDACTED]", cleaned)
        return cleaned.strip()

    @staticmethod
    def wrap_data_block(title: str, content: str) -> str:
        """Wrap untrusted campaign data in strict XML boundaries."""
        sanitized = PromptDefense.sanitize_untrusted_text(content)
        return f"\n<{title}>\n{sanitized}\n</{title}>\n"


class BaseAgent:
    """
    Base class for all specialist AI agents.
    Supports Multi-Model routing via ModelManager with Zero API Key requirements.
    """

    def __init__(self, agent_id: str, name: str, role_description: str):
        self.agent_id = agent_id
        self.name = name
        self.role_description = role_description
        self.ollama_base_url = settings.OLLAMA_BASE_URL

    @property
    def current_model(self) -> str:
        return model_manager.get_assigned_model(self.agent_id)

    async def call_llm(
        self,
        system_prompt: str,
        user_prompt: str,
        override_model: Optional[str] = None
    ) -> str:
        """
        Call local Ollama runtime or local expert heuristics.
        Zero API keys required.
        """
        model_name = override_model or self.current_model

        # If configured as deterministic heuristic, skip external HTTP call directly
        if model_name == "deterministic_expert_heuristic":
            return self._deterministic_fallback(user_prompt)

        # If Ollama has been probed and this model is not installed in Ollama runtime,
        # instantly use the specialist quantitative heuristic engine with zero latency
        if model_manager.is_ollama_online and model_manager.discovered_ollama_models:
            installed = any(
                m == model_name or m.startswith(model_name.split(":")[0]) or model_name.startswith(m.split(":")[0])
                for m in model_manager.discovered_ollama_models
            )
            if not installed:
                logger.debug(
                    f"Model '{model_name}' not found in active Ollama tags ({model_manager.discovered_ollama_models}). "
                    "Instantly executing Zero-Key Specialist Quantitative Heuristic Engine."
                )
                return self._deterministic_fallback(user_prompt)

        payload = {
            "model": model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "stream": False,
            "options": {
                "temperature": 0.2,
                "top_p": 0.9,
            }
        }

        try:
            timeout_cfg = httpx.Timeout(connect=2.0, read=12.0, write=5.0, pool=2.0)
            async with httpx.AsyncClient(timeout=timeout_cfg) as client:
                response = await client.post(
                    f"{self.ollama_base_url}/api/chat",
                    json=payload
                )
                if response.status_code == 200:
                    data = response.json()
                    content = data.get("message", {}).get("content", "")
                    if content:
                        return content
                logger.debug(
                    f"Ollama returned status {response.status_code} for {model_name}. Using specialist heuristic fallback."
                )
        except Exception as exc:
            logger.debug(
                f"Ollama local runtime unavailable ({exc}). Using specialist heuristic engine."
            )

        # Fallback to local heuristic reasoning engine
        return self._deterministic_fallback(user_prompt)

    def _deterministic_fallback(self, prompt: str) -> str:
        """Deterministic expert fallback when Ollama runtime is offline."""
        raise NotImplementedError("Subclasses must implement deterministic fallback reasoning.")

    def parse_structured_output(self, raw_text: str, schema: Type[T]) -> T:
        """Parse and validate JSON against a strict Pydantic model."""
        if not raw_text or raw_text.strip() in ["", "{}"]:
            raise ValueError(f"Empty or fallback response for {schema.__name__}.")

        # Find JSON block in text (match { ... } across lines)
        json_match = re.search(r"\{[\s\S]*\}", raw_text)
        if json_match:
            raw_json = json_match.group(0)
            try:
                data = json.loads(raw_json)
                return schema.model_validate(data)
            except Exception as e:
                logger.debug(f"JSON validation attempt: {e}")

        # If parsing fails or no json match, let subclass handle fallback
        raise ValueError(f"Could not parse valid {schema.__name__} from LLM response.")
