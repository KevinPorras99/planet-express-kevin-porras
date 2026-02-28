from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt
from fastapi import HTTPException
import httpx
from app.config import settings

security = HTTPBearer()

async def verify_clerk_token(token: str):
    try:
        header = jwt.get_unverified_header(token)
        kid = header["kid"]

        async with httpx.AsyncClient() as client:
            response = await client.get(settings.CLERK_JWKS_URL)
            jwks = response.json()

        key = next((k for k in jwks["keys"] if k["kid"] == kid), None)

        if not key:
            raise Exception("Public key not found")

        payload = jwt.decode(
            token,
            key,
            algorithms=["RS256"],
            audience=settings.CLERK_AUDIENCE,
        )

        return payload

    except Exception as e:
        print("JWT ERROR:", e)
        raise HTTPException(
            status_code=HTTPException(status.HTTP_401_UNAUTHORIZED),
            detail="Invalid or expired token",
        )

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = await verify_clerk_token(token)
    return payload