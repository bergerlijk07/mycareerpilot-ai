from sqlalchemy import Text, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, TimestampMixin


class CoverLetter(Base, TimestampMixin):
    __tablename__ = "cover_letters"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), unique=True)
    cover_letter_json: Mapped[dict | None] = mapped_column(JSONB)
    cover_letter_docx_url: Mapped[str | None] = mapped_column(Text)
    cover_letter_pdf_url: Mapped[str | None] = mapped_column(Text)

    job: Mapped["Job"] = relationship(back_populates="cover_letter")
