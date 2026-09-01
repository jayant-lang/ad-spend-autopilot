import asyncio
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

# Set test environment
os.environ["APP_ENV"] = "test"
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///:memory:"

from app.auth.security import create_access_token, get_password_hash
from app.database import Base, get_db
from app.main import app
from app.models.entities import Campaign, Organization, User

TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    future=True
)

TestSessionLocal = async_sessionmaker(
    bind=test_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)


@pytest_asyncio.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture
async def test_db():
    """Create in-memory SQLite tables for test session."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with TestSessionLocal() as session:
        yield session

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture
async def test_org_a(test_db: AsyncSession) -> Organization:
    org = Organization(name="Tenant Alpha Corp", slug="tenant-alpha", tier="GROWTH")
    test_db.add(org)
    await test_db.commit()
    await test_db.refresh(org)
    return org


@pytest_asyncio.fixture
async def test_org_b(test_db: AsyncSession) -> Organization:
    org = Organization(name="Tenant Beta Corp", slug="tenant-beta", tier="STARTER")
    test_db.add(org)
    await test_db.commit()
    await test_db.refresh(org)
    return org


@pytest_asyncio.fixture
async def test_manager_user(test_db: AsyncSession, test_org_a: Organization) -> User:
    user = User(
        organization_id=test_org_a.id,
        email="manager@tenantalpha.com",
        hashed_password=get_password_hash("Password@123"),
        full_name="Alpha Manager",
        role="MARKETING_MANAGER",
        is_active=True,
    )
    test_db.add(user)
    await test_db.commit()
    await test_db.refresh(user)
    return user


@pytest_asyncio.fixture
async def test_viewer_user(test_db: AsyncSession, test_org_a: Organization) -> User:
    user = User(
        organization_id=test_org_a.id,
        email="viewer@tenantalpha.com",
        hashed_password=get_password_hash("Password@123"),
        full_name="Alpha Viewer",
        role="VIEWER",
        is_active=True,
    )
    test_db.add(user)
    await test_db.commit()
    await test_db.refresh(user)
    return user


@pytest_asyncio.fixture
async def test_user_b(test_db: AsyncSession, test_org_b: Organization) -> User:
    user = User(
        organization_id=test_org_b.id,
        email="owner@tenantbeta.com",
        hashed_password=get_password_hash("Password@123"),
        full_name="Beta Owner",
        role="OWNER",
        is_active=True,
    )
    test_db.add(user)
    await test_db.commit()
    await test_db.refresh(user)
    return user


@pytest_asyncio.fixture
async def client(test_db: AsyncSession):
    """Async test HTTP client with database dependency override."""
    async def override_get_db():
        yield test_db

    app.dependency_overrides[get_db] = override_get_db

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

    app.dependency_overrides.clear()


@pytest.fixture
def auth_headers_manager(test_manager_user: User, test_org_a: Organization) -> dict:
    token = create_access_token({
        "sub": test_manager_user.id,
        "email": test_manager_user.email,
        "role": test_manager_user.role,
        "organization_id": test_org_a.id,
    })
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def auth_headers_viewer(test_viewer_user: User, test_org_a: Organization) -> dict:
    token = create_access_token({
        "sub": test_viewer_user.id,
        "email": test_viewer_user.email,
        "role": test_viewer_user.role,
        "organization_id": test_org_a.id,
    })
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def auth_headers_org_b(test_user_b: User, test_org_b: Organization) -> dict:
    token = create_access_token({
        "sub": test_user_b.id,
        "email": test_user_b.email,
        "role": test_user_b.role,
        "organization_id": test_org_b.id,
    })
    return {"Authorization": f"Bearer {token}"}
