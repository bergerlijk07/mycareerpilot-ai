import io
from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.dependencies import get_current_user_id
from app.schemas.onboarding import OnboardingProfileSave, OnboardingProfileResponse, SeedDataResponse, ResumeParseResponse
from app.services.onboarding_service import OnboardingService
from app.services.resume_parser_service import ResumeParserService
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/onboarding", tags=["onboarding"])


@router.get("/seed-data", response_model=SeedDataResponse)
async def get_seed_data(db: AsyncSession = Depends(get_db)):
    service = OnboardingService(db)
    return await service.get_seed_data()


@router.get("/profile", response_model=OnboardingProfileResponse | None)
async def get_profile(user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = OnboardingService(db)
    return await service.get_profile(user_id)


@router.post("/profile", response_model=OnboardingProfileResponse)
async def save_profile(data: OnboardingProfileSave, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = OnboardingService(db)
    return await service.save_profile(user_id, data)


@router.post("/complete", response_model=OnboardingProfileResponse)
async def complete_onboarding(data: OnboardingProfileSave, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = OnboardingService(db)
    return await service.save_profile(user_id, data, complete=True)


@router.post("/parse-resume", response_model=ResumeParseResponse)
async def parse_resume(file: UploadFile = File(...), user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    content = await file.read()

    # Extract text from PDF/DOCX
    text = _extract_text(content, file.filename or "")

    # Upload to S3
    resume_service = ResumeService(db)
    await resume_service.upload(user_id, file)

    # Parse with AI
    parser = ResumeParserService()
    parsed = await parser.parse(text)
    return ResumeParseResponse(**parsed)


def _extract_text(content: bytes, filename: str) -> str:
    if filename.lower().endswith(".pdf"):
        try:
            from PyPDF2 import PdfReader
            reader = PdfReader(io.BytesIO(content))
            return "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception:
            return content.decode("utf-8", errors="ignore")
    elif filename.lower().endswith(".docx"):
        try:
            from docx import Document
            doc = Document(io.BytesIO(content))
            return "\n".join(p.text for p in doc.paragraphs)
        except Exception:
            return content.decode("utf-8", errors="ignore")
    return content.decode("utf-8", errors="ignore")
