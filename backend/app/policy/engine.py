import datetime
from typing import Any, Dict, List, Optional
from app.config import settings
from app.policy.rules import PolicyEvaluationResult, PolicyRules


class DeterministicPolicyEngine:
    """
    Deterministic Policy Engine.
    Acts as an unbypassable safety barrier between AI recommendations and execution.
    """

    def __init__(
        self,
        max_increase_pct: float = settings.MAX_AUTOMATIC_BUDGET_CHANGE_PERCENT,
        max_decrease_pct: float = 20.0,
        max_daily_budget: float = settings.MAX_DAILY_SPEND_LIMIT,
        min_confidence: float = settings.MIN_AI_CONFIDENCE_THRESHOLD,
        min_conversions: int = settings.MIN_CONVERSION_VOLUME_FOR_AUTO,
        cooldown_hours: int = settings.COOLDOWN_PERIOD_HOURS,
    ):
        self.max_increase_pct = max_increase_pct
        self.max_decrease_pct = max_decrease_pct
        self.max_daily_budget = max_daily_budget
        self.min_confidence = min_confidence
        self.min_conversions = min_conversions
        self.cooldown_hours = cooldown_hours

    def evaluate_recommendation(
        self,
        current_budget: float,
        proposed_budget: float,
        confidence: float,
        risk_level: str,
        conversion_count: int,
        last_optimized_at: Optional[datetime.datetime] = None,
        is_anomaly: bool = False,
        global_kill_switch: bool = False,
        org_kill_switch: bool = False,
        campaign_kill_switch: bool = False,
    ) -> PolicyEvaluationResult:
        """
        Evaluate a proposed budget modification.
        Enforces deterministic rules and classifies whether:
        1. Approved for Automatic Execution
        2. Escalated to Human Approval Center
        3. Blocked Completely
        """
        violated_rules: List[str] = []

        # 1. Check Kill Switch
        kill_switch_violation = PolicyRules.check_kill_switch(
            global_kill_switch=global_kill_switch,
            org_kill_switch=org_kill_switch,
            campaign_kill_switch=campaign_kill_switch,
        )
        if kill_switch_violation:
            return PolicyEvaluationResult(
                is_approved_for_auto_execution=False,
                requires_human_approval=False,
                is_blocked_completely=True,
                violated_rules=[kill_switch_violation],
                notes=kill_switch_violation,
                risk_level="HIGH",
            )

        # 2. Check Anomaly Lock
        if is_anomaly:
            anomaly_note = "ANOMALY_LOCK: Campaign has an active metric anomaly. Automated execution is locked."
            return PolicyEvaluationResult(
                is_approved_for_auto_execution=False,
                requires_human_approval=True,
                is_blocked_completely=False,
                violated_rules=[anomaly_note],
                notes=anomaly_note,
                risk_level="HIGH",
            )

        # 3. Check Spend Caps (hard limit)
        spend_cap_violation = PolicyRules.check_spend_caps(
            proposed_budget=proposed_budget,
            max_daily_budget=self.max_daily_budget
        )
        if spend_cap_violation:
            violated_rules.append(spend_cap_violation)

        # 4. Check Budget Delta % Limits
        delta_violation = PolicyRules.check_budget_delta_limits(
            current_budget=current_budget,
            proposed_budget=proposed_budget,
            max_increase_pct=self.max_increase_pct,
            max_decrease_pct=self.max_decrease_pct
        )
        if delta_violation:
            violated_rules.append(delta_violation)

        # 5. Check AI Confidence & Risk
        confidence_violation = PolicyRules.check_confidence_and_risk(
            confidence=confidence,
            risk_level=risk_level,
            min_confidence=self.min_confidence
        )
        if confidence_violation:
            violated_rules.append(confidence_violation)

        # 6. Check Cooldown
        cooldown_violation = PolicyRules.check_cooldown(
            last_optimized_at=last_optimized_at,
            cooldown_hours=self.cooldown_hours
        )
        if cooldown_violation:
            violated_rules.append(cooldown_violation)

        # 7. Check Data Volume
        volume_violation = PolicyRules.check_data_volume(
            conversion_count=conversion_count,
            min_conversions=self.min_conversions
        )
        if volume_violation:
            violated_rules.append(volume_violation)

        # Determine Outcome
        if len(violated_rules) == 0:
            # 100% compliant with deterministic auto-execution criteria
            return PolicyEvaluationResult(
                is_approved_for_auto_execution=True,
                requires_human_approval=False,
                is_blocked_completely=False,
                violated_rules=[],
                notes="Passed all deterministic safety rules: within +/- 15% delta, high confidence, verified conversion volume, and cooldown satisfied.",
                risk_level="LOW",
            )
        else:
            # Requires Human in the loop
            notes = " ; ".join(violated_rules)
            effective_risk = "HIGH" if any("EXCEEDED" in r or "ANOMALY" in r or "CAP" in r for r in violated_rules) else "MEDIUM"
            return PolicyEvaluationResult(
                is_approved_for_auto_execution=False,
                requires_human_approval=True,
                is_blocked_completely=False,
                violated_rules=violated_rules,
                notes=f"Escalated to Human Approval Center: {notes}",
                risk_level=effective_risk,
            )


policy_engine = DeterministicPolicyEngine()
