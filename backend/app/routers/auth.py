from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.user import UserResponse
from app.dependencies.auth import verify_clerk_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

router = APIRouter(prefix="/api/auth", tags=["auth"])
security = HTTPBearer()


@router.post("/sync", response_model=UserResponse)
async def sync_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    clerk_payload = await verify_clerk_token(credentials.credentials)
    clerk_user_id = clerk_payload.get("sub")

    if not clerk_user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Clerk payload",
        )

    email = clerk_payload.get("email") or ""
    if not email:
        email_addresses = clerk_payload.get("email_addresses", [])
        if email_addresses:
            email = email_addresses[0].get("email_address", "")

    full_name = f"{clerk_payload.get('first_name', '')} {clerk_payload.get('last_name', '')}".strip()
    if not full_name:
        full_name = clerk_payload.get("username") or (
            email.split("@")[0] if email else "User"
        )

    existing = db.query(User).filter(User.id == clerk_user_id).first()
    if existing:
        if not existing.email or "@" not in (existing.email or ""):
            existing.email = f"{clerk_user_id}@clerk.placeholder"
            db.add(existing)
            db.commit()
            db.refresh(existing)
        return existing

    if not email or "@" not in email:
        email = f"{clerk_user_id}@clerk.placeholder"

    new_user = User(
        id=clerk_user_id,
        email=email,
        full_name=full_name,
        role=UserRole.customer,
        is_active=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user