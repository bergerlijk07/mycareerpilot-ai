from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import SecurityService
from app.core.exceptions import ConflictException, UnauthorizedException


class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_user(self, data: UserCreate) -> User:
        existing = await self.db.execute(select(User).where(User.email == data.email))
        if existing.scalar_one_or_none():
            raise ConflictException("Email already registered")
        user = User(
            email=data.email,
            full_name=data.full_name,
            hashed_password=SecurityService.hash_password(data.password),
            phone_number=data.phone_number,
            auth_provider="local",
        )
        self.db.add(user)
        await self.db.flush()
        return user

    async def authenticate(self, email: str, password: str) -> User:
        result = await self.db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        if not user or not user.hashed_password or not SecurityService.verify_password(password, user.hashed_password):
            raise UnauthorizedException()
        return user

    async def get_or_create_google_user(self, google_id: str, email: str, full_name: str) -> User:
        result = await self.db.execute(select(User).where(User.google_id == google_id))
        user = result.scalar_one_or_none()
        if user:
            return user

        # Check if email exists (link accounts)
        result = await self.db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        if user:
            user.google_id = google_id
            await self.db.flush()
            return user

        user = User(email=email, full_name=full_name, google_id=google_id, auth_provider="google")
        self.db.add(user)
        await self.db.flush()
        return user

    async def get_by_id(self, user_id: int) -> User | None:
        result = await self.db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()
