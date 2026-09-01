import datetime
import pytest
from httpx import AsyncClient
from app.models.entities import Campaign, CampaignMetric


@pytest.mark.asyncio
async def test_end_to_end_optimization_and_approval_workflow(
    client: AsyncClient,
    test_db,
    test_org_a,
    auth_headers_manager
):
    # 1. Seed a high-impact campaign that will trigger human approval (underperforming)
    campaign = Campaign(
        organization_id=test_org_a.id,
        external_id="met_cmp_e2e_01",
        name="E2E Scale & Review Test Campaign",
        platform="meta",
        daily_budget=5000.0,
        target_cpa=500.0,
        target_roas=2.5,
        status="ACTIVE",
        performance_status="UNDERPERFORMING",
    )
    test_db.add(campaign)
    await test_db.flush()

    # Add 7 days of underperforming metrics (high CPA > 850, low ROAS 1.2)
    today = datetime.date.today()
    for d in range(7):
        m = CampaignMetric(
            organization_id=test_org_a.id,
            campaign_id=campaign.id,
            date=today - datetime.timedelta(days=d),
            spend=5000.0,
            impressions=25000,
            clicks=250,
            conversions=5,  # High CPA: 1000
            revenue=6000.0,  # Low ROAS: 1.2
            roas=1.2,
            cpa=1000.0,
            cpc=20.0,
            ctr=1.0,
        )
        test_db.add(m)
    await test_db.commit()

    # 2. Trigger RocketRide Optimization Cycle
    opt_resp = await client.post("/api/v1/recommendations/generate", headers=auth_headers_manager)
    assert opt_resp.status_code == 200
    opt_data = opt_resp.json()
    assert opt_data["status"] == "SUCCESS"
    assert opt_data["total_campaigns_processed"] >= 1

    # 3. Check Recommendations List
    recs_resp = await client.get("/api/v1/recommendations", headers=auth_headers_manager)
    assert recs_resp.status_code == 200
    recs = recs_resp.json()
    assert len(recs) >= 1

    # 4. Check Approval Center
    apps_resp = await client.get("/api/v1/approvals", headers=auth_headers_manager)
    assert apps_resp.status_code == 200
    approvals = apps_resp.json()
    assert len(approvals) >= 1
    target_approval = approvals[0]
    app_id = target_approval["id"]

    # 5. Human-in-the-loop: Approve the proposed budget reduction
    act_resp = await client.post(
        f"/api/v1/approvals/{app_id}/action",
        headers=auth_headers_manager,
        json={"action": "APPROVE", "review_notes": "Approved by E2E test suite"}
    )
    assert act_resp.status_code == 200
    assert act_resp.json()["status"] == "APPROVED"

    # 6. Verify Action Execution Record
    actions_resp = await client.get("/api/v1/actions", headers=auth_headers_manager)
    assert actions_resp.status_code == 200
    actions = actions_resp.json()
    assert len(actions) >= 1
    assert any(a["execution_status"] in ["SIMULATED_SUCCESS", "LIVE_SUCCESS"] for a in actions)

    # 7. Verify Immutable Audit Log
    audit_resp = await client.get("/api/v1/audit-logs", headers=auth_headers_manager)
    assert audit_resp.status_code == 200
    audit_logs = audit_resp.json()
    assert len(audit_logs) >= 1
