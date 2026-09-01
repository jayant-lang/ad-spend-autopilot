import pytest
from httpx import AsyncClient
from app.policy.kill_switch import KillSwitchManager
from app.services.action_executor import action_executor


@pytest.mark.asyncio
async def test_global_kill_switch_blocks_execution(test_db, test_org_a):
    # 1. Engage Global Kill Switch
    KillSwitchManager.set_global_kill_switch(True)

    success, action, msg = await action_executor.execute_budget_change(
        db=test_db,
        organization_id=test_org_a.id,
        campaign_id="any-cmp-id",
        new_budget=1500.0,
        reason="Testing Kill Switch",
    )

    assert success is False
    assert "Global emergency kill switch is ENGAGED" in msg

    # Reset
    KillSwitchManager.set_global_kill_switch(False)


@pytest.mark.asyncio
async def test_organization_kill_switch_blocks_execution(test_db, test_org_a):
    # Set Org Kill Switch
    await KillSwitchManager.set_organization_kill_switch(test_db, test_org_a.id, True)

    success, action, msg = await action_executor.execute_budget_change(
        db=test_db,
        organization_id=test_org_a.id,
        campaign_id="any-cmp-id",
        new_budget=1500.0,
        reason="Testing Org Kill Switch",
    )

    assert success is False
    assert "Organization emergency kill switch is ENGAGED" in msg

    # Reset
    await KillSwitchManager.set_organization_kill_switch(test_db, test_org_a.id, False)
