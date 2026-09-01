import datetime
from dataclasses import dataclass
from typing import List, Optional
from app.config import settings


@dataclass
class PolicyEvaluationResult:
    """Result of evaluating a proposed action against deterministic policy rules."""
    is_approved_for_auto_execution: bool
    requires_human_approval: bool
    is_blocked_completely: bool
    violated_rules: List[str]
    notes: str
    risk_level: str  # "LOW", "MEDIUM", "HIGH"


class PolicyRules:
    """Deterministic rule definitions for Ad Spend Autopilot."""

    @staticmethod
    def check_kill_switch(
        global_kill_switch: bool,
        org_kill_switch: bool,
        campaign_kill_switch: bool
    ) -> Optional[str]:
        """Check if any emergency kill switch is active."""
        if global_kill_switch:
            return "GLOBAL_KILL_SWITCH_ACTIVE: All automated optimizations are globally suspended."
        if org_kill_switch:
            return "ORG_KILL_SWITCH_ACTIVE: Automated optimizations are suspended for this organization."
        if campaign_kill_switch:
            return "CAMPAIGN_KILL_SWITCH_ACTIVE: Automated optimizations are suspended for this specific campaign."
        return None

    @staticmethod
    def check_budget_delta_limits(
        current_budget: float,
        proposed_budget: float,
        max_increase_pct: float = settings.MAX_AUTOMATIC_BUDGET_CHANGE_PERCENT,
        max_decrease_pct: float = 20.0
    ) -> Optional[str]:
        """Verify budget change percentage stays within deterministic bounds."""
        if current_budget <= 0:
            return "INVALID_CURRENT_BUDGET: Current daily budget must be greater than zero."

        pct_change = ((proposed_budget - current_budget) / current_budget) * 100.0

        if pct_change > max_increase_pct:
            return (
                f"BUDGET_INCREASE_EXCEEDED: Proposed increase of {pct_change:.1f}% exceeds "
                f"maximum auto-approval limit of {max_increase_pct:.1f}%."
            )
        if pct_change < -max_decrease_pct:
            return (
                f"BUDGET_DECREASE_EXCEEDED: Proposed decrease of {abs(pct_change):.1f}% exceeds "
                f"maximum auto-approval limit of {max_decrease_pct:.1f}%."
            )
        return None

    @staticmethod
    def check_spend_caps(
        proposed_budget: float,
        max_daily_budget: float = settings.MAX_DAILY_SPEND_LIMIT,
        min_budget_floor: float = 100.0
    ) -> Optional[str]:
        """Verify proposed budget is within account ceiling and floor."""
        if proposed_budget > max_daily_budget:
            return (
                f"DAILY_CAP_EXCEEDED: Proposed daily budget of {proposed_budget} exceeds "
                f"account safety cap of {max_daily_budget}."
            )
        if proposed_budget < min_budget_floor:
            return (
                f"BUDGET_FLOOR_VIOLATION: Proposed daily budget of {proposed_budget} is below "
                f"minimum allowable floor of {min_budget_floor}."
            )
        return None

    @staticmethod
    def check_confidence_and_risk(
        confidence: float,
        risk_level: str,
        min_confidence: float = settings.MIN_AI_CONFIDENCE_THRESHOLD
    ) -> Optional[str]:
        """Ensure AI confidence is sufficient and risk is low for auto-execution."""
        if confidence < min_confidence:
            return (
                f"LOW_AI_CONFIDENCE: AI confidence {confidence:.2f} is below auto-execution "
                f"threshold of {min_confidence:.2f}."
            )
        if risk_level.upper() in ["MEDIUM", "HIGH"]:
            return (
                f"HIGH_RISK_TIER: Action risk tier is '{risk_level.upper()}'. "
                f"High-impact or uncertain actions require human verification."
            )
        return None

    @staticmethod
    def check_cooldown(
        last_optimized_at: Optional[datetime.datetime],
        cooldown_hours: int = settings.COOLDOWN_PERIOD_HOURS
    ) -> Optional[str]:
        """Prevent over-frequent modifications on the same campaign."""
        if not last_optimized_at:
            return None

        # Normalize timezone if necessary
        now = datetime.datetime.now(datetime.timezone.utc)
        if last_optimized_at.tzinfo is None:
            last_opt = last_optimized_at.replace(tzinfo=datetime.timezone.utc)
        else:
            last_opt = last_optimized_at

        elapsed = now - last_opt
        min_delta = datetime.timedelta(hours=cooldown_hours)

        if elapsed < min_delta:
            hours_left = (min_delta - elapsed).total_seconds() / 3600.0
            return (
                f"COOLDOWN_ACTIVE: Campaign was optimized {elapsed.total_seconds() / 3600.0:.1f}h ago. "
                f"Cooldown period is {cooldown_hours}h ({hours_left:.1f}h remaining)."
            )
        return None

    @staticmethod
    def check_data_volume(
        conversion_count: int,
        min_conversions: int = settings.MIN_CONVERSION_VOLUME_FOR_AUTO
    ) -> Optional[str]:
        """Ensure campaign has enough historical conversion data to justify automated scaling."""
        if conversion_count < min_conversions:
            return (
                f"INSUFFICIENT_CONVERSION_VOLUME: Campaign has {conversion_count} conversions (7-day). "
                f"At least {min_conversions} conversions required for automated budget optimization."
            )
        return None
