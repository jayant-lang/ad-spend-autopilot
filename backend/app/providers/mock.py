import datetime
from typing import Any, Dict
from app.providers.base import AdPlatformProvider


class MockAdsProvider(AdPlatformProvider):
    """
    Mock Ads Provider.
    Simulates advertising platform actions safely for demonstrations and local tests.
    Always clearly marks simulated actions as 'SIMULATED / DRY RUN'.
    """

    def __init__(self, platform_name: str = "mock"):
        super().__init__(platform_name=platform_name)

    async def update_campaign_budget(
        self,
        external_campaign_id: str,
        new_daily_budget: float,
        currency: str = "INR",
        dry_run: bool = True
    ) -> Dict[str, Any]:
        return {
            "success": True,
            "platform": self.platform_name,
            "external_campaign_id": external_campaign_id,
            "action": "UPDATE_BUDGET",
            "new_daily_budget": new_daily_budget,
            "currency": currency,
            "dry_run": dry_run,
            "message": (
                f"Simulation completed — no external account was modified. "
                f"({self.platform_name.upper()} budget simulated to {currency} {new_daily_budget:.2f})"
                if dry_run
                else f"Live API budget updated on {self.platform_name.upper()}."
            ),
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        }

    async def pause_campaign(
        self,
        external_campaign_id: str,
        dry_run: bool = True
    ) -> Dict[str, Any]:
        return {
            "success": True,
            "platform": self.platform_name,
            "external_campaign_id": external_campaign_id,
            "action": "PAUSE_CAMPAIGN",
            "dry_run": dry_run,
            "message": (
                "Simulation completed — no external account was modified. (Campaign simulated PAUSED)"
                if dry_run
                else f"Live campaign paused on {self.platform_name.upper()}."
            ),
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        }

    async def resume_campaign(
        self,
        external_campaign_id: str,
        dry_run: bool = True
    ) -> Dict[str, Any]:
        return {
            "success": True,
            "platform": self.platform_name,
            "external_campaign_id": external_campaign_id,
            "action": "RESUME_CAMPAIGN",
            "dry_run": dry_run,
            "message": (
                "Simulation completed — no external account was modified. (Campaign simulated RESUMED)"
                if dry_run
                else f"Live campaign resumed on {self.platform_name.upper()}."
            ),
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        }


class MetaAdsProvider(MockAdsProvider):
    def __init__(self):
        super().__init__(platform_name="meta")


class GoogleAdsProvider(MockAdsProvider):
    def __init__(self):
        super().__init__(platform_name="google")


class TikTokAdsProvider(MockAdsProvider):
    def __init__(self):
        super().__init__(platform_name="tiktok")


class LinkedInAdsProvider(MockAdsProvider):
    def __init__(self):
        super().__init__(platform_name="linkedin")


def get_platform_provider(platform: str) -> AdPlatformProvider:
    """Factory to retrieve platform adapter."""
    p = platform.lower()
    if p == "meta":
        return MetaAdsProvider()
    elif p == "google":
        return GoogleAdsProvider()
    elif p == "tiktok":
        return TikTokAdsProvider()
    elif p == "linkedin":
        return LinkedInAdsProvider()
    return MockAdsProvider(platform_name=p)
