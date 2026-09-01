import pytest
from app.models.entities import Campaign
from app.services.action_executor import action_executor


@pytest.mark.asyncio
async def test_action_idempotency_prevents_duplicate_execution(test_db, test_org_a):
    # 1. Create a campaign
    campaign = Campaign(
        organization_id=test_org_a.id,
        external_id="met_cmp_test_01",
        name="Idempotency Test Campaign",
        platform="meta",
        daily_budget=1000.0,
    )
    test_db.add(campaign)
    await test_db.commit()
    await test_db.refresh(campaign)

    # 2. First Execution -> Must Succeed
    success1, action1, msg1 = await action_executor.execute_budget_change(
        db=test_db,
        organization_id=test_org_a.id,
        campaign_id=campaign.id,
        new_budget=1150.0,
        reason="First Budget Scale",
    )
    assert success1 is True
    assert action1 is not None

    # 3. Duplicate Execution with same parameters -> Must be Blocked by Idempotency Key
    success2, action2, msg2 = await action_executor.execute_budget_change(
        db=test_db,
        organization_id=test_org_a.id,
        campaign_id=campaign.id,
        new_budget=1150.0,
        reason="Duplicate Accident Trigger",
    )
    assert success2 is False
    assert action2 is None
    assert "IDEMPOTENCY_BLOCKED" in msg2
