from typing import Optional
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.entities import Campaign, Organization

# Global in-memory kill switch for instant process-level protection
_GLOBAL_KILL_SWITCH: bool = False


class KillSwitchManager:
    """Manages multi-tier emergency stops."""

    @classmethod
    def set_global_kill_switch(cls, enabled: bool) -> bool:
        global _GLOBAL_KILL_SWITCH
        _GLOBAL_KILL_SWITCH = enabled
        return _GLOBAL_KILL_SWITCH

    @classmethod
    def get_global_kill_switch(cls) -> bool:
        global _GLOBAL_KILL_SWITCH
        return _GLOBAL_KILL_SWITCH

    @classmethod
    async def set_organization_kill_switch(
        cls,
        db: AsyncSession,
        organization_id: str,
        enabled: bool
    ) -> bool:
        await db.execute(
            update(Organization)
            .where(Organization.id == organization_id)
            .values(kill_switch_enabled=enabled)
        )
        await db.commit()
        return enabled

    @classmethod
    async def set_campaign_kill_switch(
        cls,
        db: AsyncSession,
        organization_id: str,
        campaign_id: str,
        enabled: bool
    ) -> bool:
        await db.execute(
            update(Campaign)
            .where(
                Campaign.id == campaign_id,
                Campaign.organization_id == organization_id
            )
            .values(kill_switch_enabled=enabled)
        )
        await db.commit()
        return enabled

    @classmethod
    async def is_execution_allowed(
        cls,
        db: AsyncSession,
        organization_id: str,
        campaign_id: Optional[str] = None
    ) -> tuple[bool, str]:
        """Verify all tiers of kill switch."""
        if cls.get_global_kill_switch():
            return False, "Global emergency kill switch is ENGAGED. All actions blocked."

        org_res = await db.execute(
            select(Organization.kill_switch_enabled).where(Organization.id == organization_id)
        )
        org_ks = org_res.scalar_one_or_none()
        if org_ks:
            return False, "Organization emergency kill switch is ENGAGED. All actions for this organization are blocked."

        if campaign_id:
            cmp_res = await db.execute(
                select(Campaign.kill_switch_enabled).where(
                    Campaign.id == campaign_id,
                    Campaign.organization_id == organization_id
                )
            )
            cmp_ks = cmp_res.scalar_one_or_none()
            if cmp_ks:
                return False, f"Campaign emergency kill switch is ENGAGED for campaign {campaign_id}."

        return True, "Execution permitted."
