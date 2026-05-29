from sqlalchemy import Text, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class OptimizedResume(Base, TimestampMixin):
    __tablename__ = "optimized_resumes"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), unique=True)
    master_resume_id: Mapped[int | None] = mapped_column(ForeignKey("resumes.id"))
    optimized_resume_json: Mapped[dict | None] = mapped_column(JSONB)
    optimized_docx_url: Mapped[str | None] = mapped_column(Text)
    optimized_pdf_url: Mapped[str | None] = mapped_column(Text)
    ats_keywords_used: Mapped[list | None] = mapped_column(JSONB)
    missing_keywords: Mapped[list | None] = mapped_column(JSONB)

    job: Mapped["Job"] = relationship(back_populates="optimized_resume")
