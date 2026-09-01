import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_auth_login_success(client: AsyncClient, test_manager_user):
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": test_manager_user.email, "password": "Password@123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["role"] == "MARKETING_MANAGER"
    assert data["email"] == test_manager_user.email


@pytest.mark.asyncio
async def test_auth_login_invalid_password(client: AsyncClient, test_manager_user):
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": test_manager_user.email, "password": "WrongPassword"}
    )
    assert response.status_code == 401
    assert "Incorrect email or password" in response.json()["detail"]


@pytest.mark.asyncio
async def test_unauthenticated_access_blocked(client: AsyncClient):
    response = await client.get("/api/v1/campaigns")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_rbac_viewer_cannot_create_campaign(client: AsyncClient, auth_headers_viewer):
    response = await client.post(
        "/api/v1/campaigns",
        headers=auth_headers_viewer,
        json={
            "name": "Viewer Attempt",
            "platform": "meta",
            "daily_budget": 1000.0,
            "objective": "CONVERSIONS"
        }
    )
    assert response.status_code == 403
    assert "lacks permission" in response.json()["detail"]


@pytest.mark.asyncio
async def test_rbac_manager_can_create_campaign(client: AsyncClient, auth_headers_manager):
    response = await client.post(
        "/api/v1/campaigns",
        headers=auth_headers_manager,
        json={
            "name": "Manager Campaign",
            "platform": "meta",
            "daily_budget": 2000.0,
            "objective": "CONVERSIONS"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Manager Campaign"
    assert data["daily_budget"] == 2000.0
