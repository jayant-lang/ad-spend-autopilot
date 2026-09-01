import datetime
import pytest
from app.policy.engine import DeterministicPolicyEngine


def test_policy_engine_safe_increase_auto_approved():
    engine = DeterministicPolicyEngine(
        max_increase_pct=15.0,
        max_decrease_pct=20.0,
        max_daily_budget=50000.0,
        min_confidence=0.90,
        min_conversions=10,
        cooldown_hours=24,
    )

    result = engine.evaluate_recommendation(
        current_budget=1000.0,
        proposed_budget=1120.0,  # +12% increase (<= 15%)
        confidence=0.95,
        risk_level="LOW",
        conversion_count=25,
        last_optimized_at=datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=48),
        is_anomaly=False,
    )

    assert result.is_approved_for_auto_execution is True
    assert result.requires_human_approval is False
    assert result.is_blocked_completely is False
    assert len(result.violated_rules) == 0


def test_policy_engine_large_increase_escalated():
    engine = DeterministicPolicyEngine(max_increase_pct=15.0)

    # Attempt +50% increase
    result = engine.evaluate_recommendation(
        current_budget=1000.0,
        proposed_budget=1500.0,
        confidence=0.95,
        risk_level="LOW",
        conversion_count=50,
        last_optimized_at=datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=48),
    )

    assert result.is_approved_for_auto_execution is False
    assert result.requires_human_approval is True
    assert any("BUDGET_INCREASE_EXCEEDED" in r for r in result.violated_rules)


def test_policy_engine_low_confidence_escalated():
    engine = DeterministicPolicyEngine(min_confidence=0.90)

    result = engine.evaluate_recommendation(
        current_budget=1000.0,
        proposed_budget=1100.0,
        confidence=0.78,  # Below 0.90
        risk_level="LOW",
        conversion_count=50,
        last_optimized_at=datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=48),
    )

    assert result.is_approved_for_auto_execution is False
    assert result.requires_human_approval is True
    assert any("LOW_AI_CONFIDENCE" in r for r in result.violated_rules)


def test_policy_engine_cooldown_enforced():
    engine = DeterministicPolicyEngine(cooldown_hours=24)

    result = engine.evaluate_recommendation(
        current_budget=1000.0,
        proposed_budget=1100.0,
        confidence=0.95,
        risk_level="LOW",
        conversion_count=50,
        last_optimized_at=datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=6),  # 6h ago (< 24h)
    )

    assert result.is_approved_for_auto_execution is False
    assert result.requires_human_approval is True
    assert any("COOLDOWN_ACTIVE" in r for r in result.violated_rules)


def test_policy_engine_spend_cap_enforced():
    engine = DeterministicPolicyEngine(max_daily_budget=50000.0)

    result = engine.evaluate_recommendation(
        current_budget=48000.0,
        proposed_budget=55000.0,  # Exceeds 50,000 cap
        confidence=0.95,
        risk_level="LOW",
        conversion_count=100,
        last_optimized_at=datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=48),
    )

    assert result.is_approved_for_auto_execution is False
    assert result.requires_human_approval is True
    assert any("DAILY_CAP_EXCEEDED" in r for r in result.violated_rules)
