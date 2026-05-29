from fastapi import APIRouter, Depends, Query
from fastapi.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import SecurityService
from app.schemas.user import UserCreate, UserResponse, TokenResponse, LoginRequest
from app.services.user_service import UserService
from app.services.google_oauth_service import GoogleOAuthService
from app.services.notification_service import NotificationService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=201)
async def register(data: UserCreate, db: AsyncSession = Depends(get_db)):
    service = UserService(db)
    user = await service.create_user(data)
    try:
        await NotificationService().send_welcome_email(user.email, user.full_name)
    except Exception:
        pass  # Don't block signup if email fails
    return user


@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    service = UserService(db)
    user = await service.authenticate(data.email, data.password)
    return TokenResponse(
        access_token=SecurityService.create_access_token(str(user.id)),
        refresh_token=SecurityService.create_refresh_token(str(user.id)),
    )


@router.get("/google")
async def google_login():
    """Redirect to Google OAuth consent screen."""
    oauth = GoogleOAuthService()
    return RedirectResponse(url=oauth.get_authorization_url())


@router.get("/google/callback")
async def google_callback(code: str = Query(...), db: AsyncSession = Depends(get_db)):
    """Handle Google OAuth callback and redirect to frontend with token."""
    oauth = GoogleOAuthService()
    token_data = await oauth.exchange_code(code)
    user_info = await oauth.get_user_info(token_data["access_token"])

    service = UserService(db)
    user = await service.get_or_create_google_user(
        google_id=user_info["id"],
        email=user_info["email"],
        full_name=user_info.get("name", user_info["email"]),
    )
    access_token = SecurityService.create_access_token(str(user.id))
    return RedirectResponse(url=f"http://localhost:5173/auth/callback?token={access_token}")
