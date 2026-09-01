from typing import Literal
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application Settings for Ad Spend Autopilot.
    Reads from environment variables and .env file.
    """
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    # Core Application
    APP_NAME: str = "Ad Spend Autopilot"
    APP_ENV: Literal["development", "production", "test"] = "development"
    APP_PORT: int = 8000
    DEBUG: bool = True
    SECRET_KEY: str = "dev-secret-key-change-in-production-must-be-32-chars-long"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./ad_spend_autopilot.db"

    # Execution Mode: 'dry_run' | 'live'
    AD_EXECUTION_MODE: Literal["dry_run", "live"] = "dry_run"

    # Local AI Runtime (Ollama)
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2"
    OLLAMA_TIMEOUT_SECONDS: int = 60

    # RocketRide DAP Pipeline Orchestrator
    ROCKETRIDE_URI: str = "ws://localhost:5565/task/service"
    ROCKETRIDE_APIKEY: str = "dev-rocketride-api-key-placeholder"
    ROCKETRIDE_TRACE_LEVEL: str = "summary"
    ROCKETRIDE_CLOUD_URI: str = "https://api.rocketride.ai"

    # Deterministic Policy Engine Constraints
    MAX_AUTOMATIC_BUDGET_CHANGE_PERCENT: float = 15.0  # Max +/- 15% without human approval
    MAX_DAILY_SPEND_LIMIT: float = 50000.0
    MIN_AI_CONFIDENCE_THRESHOLD: float = 0.90
    MIN_CONVERSION_VOLUME_FOR_AUTO: int = 10
    COOLDOWN_PERIOD_HOURS: int = 24
    MAX_AUTO_ACTIONS_PER_HOUR: int = 5

    # Cost & Observability Limits
    MAX_LLM_CALLS_PER_RUN: int = 50
    MAX_BATCH_SIZE: int = 250
    MAX_PIPELINE_RUNTIME_SECONDS: int = 300
    RATE_LIMIT_PER_MINUTE: int = 120

    # Security & CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]


settings = Settings()
