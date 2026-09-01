from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional


class AdPlatformProvider(ABC):
    """Abstract interface for advertising platform adapters."""

    def __init__(self, platform_name: str):
        self.platform_name = platform_name

    @abstractmethod
    async def update_campaign_budget(
        self,
        external_campaign_id: str,
        new_daily_budget: float,
        currency: str = "INR",
        dry_run: bool = True
    ) -> Dict[str, Any]:
        """Update campaign daily budget."""
        pass

    @abstractmethod
    async def pause_campaign(
        self,
        external_campaign_id: str,
        dry_run: bool = True
    ) -> Dict[str, Any]:
        """Pause a campaign."""
        pass

    @abstractmethod
    async def resume_campaign(
        self,
        external_campaign_id: str,
        dry_run: bool = True
    ) -> Dict[str, Any]:
        """Resume a campaign."""
        pass
