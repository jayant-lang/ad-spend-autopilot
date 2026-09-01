import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_tenant_isolation_list_and_read(
    client: AsyncClient,
    auth_headers_manager,
    auth_headers_org_b
):
    # 1. Organization A creates a campaign
    create_resp = await client.post(
        "/api/v1/campaigns",
        headers=auth_headers_manager,
        json={
            "name": "Confidential Alpha Campaign",
            "platform": "google",
            "daily_budget": 5000.0,
            "objective": "CONVERSIONS"
        }
    )
    assert create_resp.status_code == 200
    camp_a_id = create_resp.json()["id"]

    # 2. Organization B lists campaigns -> Must NOT see Org A's campaign
    list_b_resp = await client.get("/api/v1/campaigns", headers=auth_headers_org_b)
    assert list_b_resp.status_code == 200
    b_campaigns = list_b_resp.json()
    assert all(c["id"] != camp_a_id for c in b_campaigns)

    # 3. Organization B directly requests Org A's campaign ID (IDOR attack test) -> Must return 404
    get_idor_resp = await client.get(f"/api/v1/campaigns/{camp_a_id}", headers=auth_headers_org_b)
    assert get_idor_resp.status_code == 404
    assert get_idor_resp.json()["detail"] == "Campaign not found."

    # 4. Organization B attempts to modify Org A's campaign -> Must return 404
    patch_idor_resp = await client.patch(
        f"/api/v1/campaigns/{camp_a_id}",
        headers=auth_headers_org_b,
        json={"daily_budget": 10.0}
    )
    assert patch_idor_resp.status_code == 404
