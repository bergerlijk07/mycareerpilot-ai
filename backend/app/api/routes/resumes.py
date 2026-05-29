import io
import logging
from fastapi import APIRouter, Depends, UploadFile, File
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.dependencies import get_current_user_id
from app.schemas.resume import ResumeResponse, ResumeUploadResponse
from app.models.resume import Resume
from app.services.s3_service import S3Service
from app.services.resume_parser_service import ResumeParserService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/resumes", tags=["resumes"])


class ResumeUpdateRequest(BaseModel):
    candidate_profile: dict


@router.post("/upload", response_model=ResumeResponse, status_code=201)
async def upload_resume(file: UploadFile = File(...), user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    content = await file.read()

    # Upload to S3
    s3 = S3Service()
    s3_key = f"resumes/{user_id}/{file.filename}"
    s3_url = await s3.upload(s3_key, content, file.content_type)

    # Extract text
    text = _extract_text(content, file.filename or "")

    # Create resume record
    resume = Resume(user_id=user_id, file_name=file.filename, s3_url=s3_url, is_primary=True, parsed_text=text or None)
    db.add(resume)
    await db.flush()

    # Parse with AI and populate candidate_profile
    if text.strip():
        try:
            parser = ResumeParserService()
            parsed = await parser.parse(text)
            resume.candidate_profile = parsed
            await db.flush()
        except Exception as e:
            logger.error(f"Resume parsing failed: {e}")

    return resume


@router.get("", response_model=list[ResumeResponse])
async def list_resumes(user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    from sqlalchemy import select
    result = await db.execute(select(Resume).where(Resume.user_id == user_id))
    return list(result.scalars().all())


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(resume_id: int, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    from sqlalchemy import select
    result = await db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id))
    resume = result.scalar_one_or_none()
    if not resume:
        from app.core.exceptions import NotFoundException
        raise NotFoundException("Resume")
    return resume


@router.patch("/{resume_id}", response_model=ResumeResponse)
async def update_resume(resume_id: int, body: ResumeUpdateRequest, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    from sqlalchemy import select
    result = await db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id))
    resume = result.scalar_one_or_none()
    if not resume:
        from app.core.exceptions import NotFoundException
        raise NotFoundException("Resume")
    resume.candidate_profile = body.candidate_profile
    await db.flush()
    return resume


@router.delete("/{resume_id}", status_code=204)
async def delete_resume(resume_id: int, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    from sqlalchemy import select
    result = await db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id))
    resume = result.scalar_one_or_none()
    if not resume:
        from app.core.exceptions import NotFoundException
        raise NotFoundException("Resume")
    await db.delete(resume)
    await db.flush()


@router.post("/{resume_id}/parse", response_model=ResumeResponse)
async def parse_resume(resume_id: int, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    """Re-parse an existing resume with AI."""
    from sqlalchemy import select
    result = await db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id))
    resume = result.scalar_one_or_none()
    if not resume:
        from app.core.exceptions import NotFoundException
        raise NotFoundException("Resume")

    text = resume.parsed_text
    if not text:
        # Download from S3 and extract text
        s3 = S3Service()
        s3_key = resume.s3_url.replace(f"s3://{s3.bucket}/", "")
        try:
            resp = s3.client.get_object(Bucket=s3.bucket, Key=s3_key)
            content = resp["Body"].read()
            text = _extract_text(content, resume.file_name)
            resume.parsed_text = text
        except Exception as e:
            logger.error(f"S3 download failed: {e}")
            from fastapi import HTTPException
            raise HTTPException(status_code=400, detail="Could not retrieve resume file. Please re-upload.")

    if not text.strip():
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="No text could be extracted from the resume.")

    parser = ResumeParserService()
    parsed = await parser.parse(text)
    resume.candidate_profile = parsed
    await db.flush()
    return resume


def _extract_text(content: bytes, filename: str) -> str:
    if filename.lower().endswith(".pdf"):
        try:
            from PyPDF2 import PdfReader
            reader = PdfReader(io.BytesIO(content))
            return "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception as e:
            logger.error(f"PDF extraction failed: {e}")
            return ""
    elif filename.lower().endswith(".docx"):
        try:
            from docx import Document
            doc = Document(io.BytesIO(content))
            return "\n".join(p.text for p in doc.paragraphs)
        except Exception as e:
            logger.error(f"DOCX extraction failed: {e}")
            return ""
    return content.decode("utf-8", errors="ignore")
