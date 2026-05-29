from datetime import datetime
from pydantic import BaseModel


class JobCriteriaCreate(BaseModel):
    title: str
    keywords: list[str] | None = None
    location: str | None = None
    remote_preference: str | None = None
    salary_min: int | None = None
    salary_max: int | None = None
    exclusions: list[str] | None = None


class JobCriteriaUpdate(BaseModel):
    title: str | None = None
    keywords: list[str] | None = None
    location: str | None = None
    remote_preference: str | None = None
    salary_min: int | None = None
    salary_max: int | None = None
    exclusions: list[str] | None = None
    is_active: bool | None = None


class JobCriteriaResponse(BaseModel):
    id: int
    title: str
    keywords: list[str] | None
    location: str | None
    remote_preference: str | None
    salary_min: int | None
    salary_max: int | None
    exclusions: list[str] | None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
