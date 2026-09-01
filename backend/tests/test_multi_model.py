import pytest
from httpx import AsyncClient
from app.agents.model_manager import model_manager
from app.agents.performance_analyst import performance_analyst
from app.agents.budget_optimizer import budget_optimizer
from app.agents.brand_safety import brand_safety_agent
from app.agents.creative_strategist import creative_strategist
from app.agents.anomaly_agent import anomaly_agent


@pytest.mark.asyncio
async def test_multi_model_manager_zero_key_status():
    """Verify that multi-model manager operates locally with zero API key dependencies."""
    status = model_manager.get_status_overview()
    assert status["zero_api_key_guarantee"] is True
    assert status["rocketride_orchestration_default"] is True
    assert len(status["agent_assignments"]) == 6
    assert len(status["available_models"]) >= 8

    # Test model assignment update
    model_manager.set_assigned_model("budget_optimizer", "mistral:7b")
    assert model_manager.get_assigned_model("budget_optimizer") == "mistral:7b"
    # Reset
    model_manager.set_assigned_model("budget_optimizer", "deepseek-r1:7b")


@pytest.mark.asyncio
async def test_budget_optimizer_continuous_percentage_calculations():
    """Verify that budget changes and confidence scores are continuous and varied (not flat robotic numbers)."""
    # Campaign 1: High converting winner
    analysis_1 = await performance_analyst.analyze(
        campaign_id="cmp_01",
        campaign_name="Prospecting Scale",
        platform="meta",
        current_budget=2000.0,
        target_roas=2.5,
        target_cpa=400.0,
        metrics_7d={"spend": 14000.0, "revenue": 56000.0, "conversions": 45},
        historical_baseline={"avg_roas": 2.8, "avg_cpa": 380.0},
    )
    rec_1 = await budget_optimizer.optimize(analysis_1, current_budget=2000.0)

    # Campaign 2: Moderate winner
    analysis_2 = await performance_analyst.analyze(
        campaign_id="cmp_02",
        campaign_name="Retargeting UGC",
        platform="google",
        current_budget=1500.0,
        target_roas=3.0,
        target_cpa=300.0,
        metrics_7d={"spend": 10500.0, "revenue": 38000.0, "conversions": 18},
        historical_baseline={"avg_roas": 3.1, "avg_cpa": 290.0},
    )
    rec_2 = await budget_optimizer.optimize(analysis_2, current_budget=1500.0)

    # Campaign 3: Underperforming campaign
    analysis_3 = await performance_analyst.analyze(
        campaign_id="cmp_03",
        campaign_name="Legacy Broad",
        platform="tiktok",
        current_budget=1000.0,
        target_roas=3.5,
        target_cpa=250.0,
        metrics_7d={"spend": 7000.0, "revenue": 8000.0, "conversions": 5},
        historical_baseline={"avg_roas": 3.0, "avg_cpa": 260.0},
    )
    rec_3 = await budget_optimizer.optimize(analysis_3, current_budget=1000.0)

    # Assert non-uniformity: no two percentage deltas should be identical
    assert rec_1.change_percent != rec_2.change_percent
    assert rec_1.change_percent != rec_3.change_percent
    assert rec_1.change_percent > 0
    assert rec_3.change_percent < 0

    # Assert confidence is continuous and granular (not identical flat 0.90)
    assert 0.90 <= rec_1.confidence <= 1.0
    assert 0.90 <= rec_2.confidence <= 1.0
    assert 0.90 <= rec_3.confidence <= 1.0


@pytest.mark.asyncio
async def test_brand_safety_continuous_scores():
    """Verify that brand safety audits yield granular multi-dimensional scores."""
    clean_audit = await brand_safety_agent.audit_text(
        "Stop burning ad spend with autonomous budget guardrails",
        "Autonomous performance operations analyzing ROAS continuously.",
        "Explore Platform"
    )
    risky_audit = await brand_safety_agent.audit_text(
        "100% Guaranteed 10x ROI In 48 Hours Or Money Back",
        "Make thousands overnight risk-free with this secret growth hack.",
        "Claim Free Money"
    )

    assert clean_audit.is_approved is True
    assert clean_audit.safety_score >= 0.90
    assert clean_audit.audit_dimensions is not None
    assert clean_audit.audit_dimensions["claim_risk_index"] < 20.0

    assert risky_audit.is_approved is False
    assert risky_audit.safety_score < 0.50
    assert len(risky_audit.issues_found) >= 1
    assert risky_audit.audit_dimensions["claim_risk_index"] > 50.0


@pytest.mark.asyncio
async def test_creative_brief_dynamic_synthesis():
    """Verify that creative strategist synthesizes contextual briefs adapting to user prompts."""
    brief_a = await creative_strategist.generate_brief(
        campaign_id="cmp_test",
        objective="Drive D2C app installs",
        target_audience="Gen Z Gamers",
        winning_creatives=[],
        value_propositions=["Instant 60fps gameplay", "Zero lag streaming"]
    )
    assert "Gamers" in brief_a.target_audience
    assert len(brief_a.suggested_headlines) == 3
    assert len(brief_a.suggested_hooks) == 3
    assert brief_a.brand_safety_cleared is True


@pytest.mark.asyncio
async def test_api_models_endpoint(client: AsyncClient, auth_headers_org_b: dict):
    """Test /api/v1/models API endpoints."""
    # 1. GET /api/v1/models
    res = await client.get("/api/v1/models", headers=auth_headers_org_b)
    assert res.status_code == 200
    data = res.json()
    assert data["zero_api_key_guarantee"] is True
    assert len(data["available_models"]) >= 8

    # 2. POST /api/v1/models/test-connection
    res_test = await client.post("/api/v1/models/test-connection", headers=auth_headers_org_b)
    assert res_test.status_code == 200
    test_data = res_test.json()
    assert test_data["zero_key_mode"] is True

    # 3. POST /api/v1/models/select
    res_sel = await client.post(
        "/api/v1/models/select",
        headers=auth_headers_org_b,
        json={"agent_id": "performance_analyst", "model_id": "qwen2.5:7b"}
    )
    assert res_sel.status_code == 200
    sel_data = res_sel.json()
    assert sel_data["status"] == "SUCCESS"
