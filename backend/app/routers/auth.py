from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.user import UserResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/sync", response_model=UserResponse)
async def sync_user(
    clerk_payload: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Sync Clerk user with local database.
    Creates the user if it does not exist.
    """

    clerk_user_id = clerk_payload.get("sub")
    if not clerk_user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Clerk payload",
        )

    # Extract email
    email = clerk_payload.get("email") or ""
    if not email:
        email_addresses = clerk_payload.get("email_addresses", [])
        if email_addresses:
            email = email_addresses[0].get("email_address", "")

    # Build full name
    full_name = f"{clerk_payload.get('first_name', '')} {clerk_payload.get('last_name', '')}".strip()
    if not full_name:
        full_name = clerk_payload.get("username") or (
            email.split("@")[0] if email else "User"
        )

    # Check if user exists
    existing = db.query(User).filter(User.id == clerk_user_id).first()
    if existing:
        # Ensure existing user has a valid email for response validation
        if not existing.email or "@" not in (existing.email or ""):
            existing.email = f"{clerk_user_id}@clerk.placeholder"
            db.add(existing)
            db.commit()
            db.refresh(existing)
        return existing

    # Ensure we have a valid email (Pydantic EmailStr requires an @)
    if not email or "@" not in email:
        email = f"{clerk_user_id}@clerk.placeholder"

    # Create new user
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