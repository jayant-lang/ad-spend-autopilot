import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.auth.security import create_access_token, get_password_hash, verify_password
from app.database import get_db
from app.models.entities import Organization, User
from app.schemas.domain import LoginRequest, Token, UserCreate, UserResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=Token)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate with email & password and return a signed JWT token."""
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()

    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your user account is currently disabled."
        )

    org_res = await db.execute(select(Organization).where(Organization.id == user.organization_id))
    org = org_res.scalar_one_or_none()

    token_data = {
        "sub": user.id,
        "email": user.email,
        "role": user.role,
        "organization_id": user.organization_id,
        "organization_name": org.name if org else "Default",
    }
    access_token = create_access_token(data=token_data)

    return Token(
        access_token=access_token,
        token_type="bearer",
        expires_in=1440 * 60,
        user_id=user.id,
        email=user.email,
        role=user.role,
        organization_id=user.organization_id,
        organization_name=org.name if org else "Default",
    )


@router.post("/register", response_model=Token)
async def register(payload: UserCreate, db: AsyncSession = Depends(get_db)):
    """Register a new tenant organization and owner user account."""
    existing_user = await db.execute(select(User).where(User.email == payload.email.lower()))
    if existing_user.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )

    # Create Organization
    org_name = payload.organization_name or "My Performance Organization"
    org_slug = org_name.lower().replace(" ", "-").replace(".", "") + f"-{uuid.uuid4().hex[:6]}"
    org = Organization(name=org_name, slug=org_slug, tier="GROWTH")
    db.add(org)
    await db.flush()

    user = User(
        organization_id=org.id,
        email=payload.email.lower(),
        hashed_password=get_password_hash(payload.password),
        full_name=payload.full_name,
        role="OWNER",
        is_active=True,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token_data = {
        "sub": user.id,
        "email": user.email,
        "role": user.role,
        "organization_id": org.id,
        "organization_name": org.name,
    }
    access_token = create_access_token(data=token_data)

    return Token(
        access_token=access_token,
        token_type="bearer",
        expires_in=1440 * 60,
        user_id=user.id,
        email=user.email,
        role=user.role,
        organization_id=org.id,
        organization_name=org.name,
    )


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_active_user)):
    """Get authenticated user profile."""
    return current_user
