from datetime import datetime
from sqlalchemy import String, Integer, Text, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class Job(Base, TimestampMixin):
    __tablename__ = "jobs"
    __table_args__ = (UniqueConstraint("user_id", "job_hash"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    criteria_id: Mapped[int | None] = mapped_column(ForeignKey("job_search_criteria.id"))
    source_name: Mapped[str | None] = mapped_column(String(100))
    external_job_id: Mapped[str | None] = mapped_column(String(255))
    job_title: Mapped[str] = mapped_column(String(255))
    company_name: Mapped[str | None] = mapped_column(String(255))
    location: Mapped[str | None] = mapped_column(String(255))
    job_description: Mapped[str | None] = mapped_column(Text)
    job_url: Mapped[str] = mapped_column(Text)
    apply_url: Mapped[str | None] = mapped_column(Text)
    posted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(50), default="DISCOVERED")
    match_score: Mapped[int | None] = mapped_column(Integer)
    match_reason: Mapped[str | None] = mapped_column(Text)
    job_hash: Mapped[str] = mapped_column(String(255), index=True)

    optimized_resume: Mapped["OptimizedResume | None"] = relationship(back_populates="job", uselist=False)
    cover_letter: Mapped["CoverLetter | None"] = relationship(back_populates="job", uselist=False)
    salary_insight: Mapped["SalaryInsight | None"] = relationship(back_populates="job", uselist=False)
