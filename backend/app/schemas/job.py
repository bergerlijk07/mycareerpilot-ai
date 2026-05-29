from datetime import datetime
from pydantic import BaseModel


class JobResponse(BaseModel):
    id: int
    job_title: str
    company_name: str | None
    location: str | None
    job_url: str
    status: str
    match_score: int | None
    match_reason: str | None
    posted_at: datetime | None
    created_at: datetime

    class Config:
        from_attributes = True


class JobDetailResponse(JobResponse):
    job_description: str | None
    apply_url: str | None
    source_name: str | None
    optimized_resume: "OptimizedResumeResponse | None" = None
    cover_letter: "CoverLetterResponse | None" = None
    salary_insight: "SalaryInsightResponse | None" = None


class JobStatusUpdate(BaseModel):
    status: str


class OptimizedResumeResponse(BaseModel):
    id: int
    optimized_resume_json: dict | None
    optimized_docx_url: str | None
    optimized_pdf_url: str | None
    ats_keywords_used: list | None
    missing_keywords: list | None
    created_at: datetime

    class Config:
        from_attributes = True


class CoverLetterResponse(BaseModel):
    id: int
    cover_letter_json: dict | None
    cover_letter_docx_url: str | None
    cover_letter_pdf_url: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class SalaryInsightResponse(BaseModel):
    id: int
    salary_min: float | None
    salary_max: float | None
    currency: str | None
    pay_period: str | None
    source: str | None
    confidence: str | None
    notes: str | None

    class Config:
        from_attributes = True


JobDetailResponse.model_rebuild()
