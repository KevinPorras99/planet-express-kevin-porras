from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User, UserRole
from ..schemas.user import UserCreate, UserResponse
from ..dependencies.auth import get_current_user, verify_clerk_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

router = APIRouter(prefix="/api/auth", tags=["auth"])
security = HTTPBearer()


@router.post("/sync", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def sync_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
<<<<<<< HEAD
    clerk_user_id = clerk_payload.get("sub")

    if not clerk_user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Clerk payload",
        )

    email = clerk_payload.get("email") or ""
=======
    """
    Called after Clerk login to sync user in our DB.
    Creates user if not exists, returns user data.
    """
    token = credentials.credentials
    payload = await verify_clerk_token(token)

    clerk_user_id = payload.get("sub")
    email = payload.get("email") or ""
    # Clerk may store email in different places
>>>>>>> parent of db50992 (Dashboard funcional con Login)
    if not email:
        primary_email = payload.get("email_addresses", [{}])
        if isinstance(primary_email, list) and primary_email:
            email = primary_email[0].get("email_address", "")

<<<<<<< HEAD
    full_name = f"{clerk_payload.get('first_name', '')} {clerk_payload.get('last_name', '')}".strip()
=======
    full_name = f"{payload.get('first_name', '')} {payload.get('last_name', '')}".strip()
>>>>>>> parent of db50992 (Dashboard funcional con Login)
    if not full_name:
        full_name = payload.get("username", email.split("@")[0] if email else "User")

    existing = db.query(User).filter(User.id == clerk_user_id).first()
    if existing:
<<<<<<< HEAD
        if not existing.email or "@" not in (existing.email or ""):
            existing.email = f"{clerk_user_id}@clerk.placeholder"
            db.add(existing)
            db.commit()
            db.refresh(existing)
        return existing

    if not email or "@" not in email:
        email = f"{clerk_user_id}@clerk.placeholder"

=======
        return existing

    # Create new user with customer role by default
>>>>>>> parent of db50992 (Dashboard funcional con Login)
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


@router.post("/register", response_model=UserResponse)
async def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
):
    """Register or update user from Clerk webhook / manual sync."""
    existing = db.query(User).filter(User.id == user_data.id).first()
    if existing:
        return existing

    existing_email = db.query(User).filter(User.email == user_data.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    new_user = User(
        id=user_data.id,
        email=user_data.email,
        full_name=user_data.full_name,
        role=UserRole.customer,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user
