from sqlalchemy import String, Integer, Boolean, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base, TimestampMixin


class UserOnboardingProfile(Base, TimestampMixin):
    __tablename__ = "user_onboarding_profiles"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, index=True)
    job_roles: Mapped[list | None] = mapped_column(JSONB)  # selected role IDs
    industries: Mapped[list | None] = mapped_column(JSONB)
    experience_years: Mapped[int | None] = mapped_column(Integer)
    preferred_locations: Mapped[list | None] = mapped_column(JSONB)  # city IDs
    remote_preference: Mapped[str | None] = mapped_column(String(50))  # remote/hybrid/onsite/any
    salary_min: Mapped[int | None] = mapped_column(Integer)
    salary_max: Mapped[int | None] = mapped_column(Integer)
    salary_currency: Mapped[str | None] = mapped_column(String(10), default="USD")
    skills: Mapped[list | None] = mapped_column(JSONB)
    is_onboarding_complete: Mapped[bool] = mapped_column(Boolean, default=False)
