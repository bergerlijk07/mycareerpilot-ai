from pydantic import BaseModel


class OnboardingProfileSave(BaseModel):
    job_roles: list[str] | None = None
    industries: list[str] | None = None
    experience_years: int | None = None
    preferred_locations: list[str] | None = None
    remote_preference: str | None = None
    salary_min: int | None = None
    salary_max: int | None = None
    salary_currency: str = "USD"
    skills: list[str] | None = None


class OnboardingProfileResponse(OnboardingProfileSave):
    id: int
    user_id: int
    is_onboarding_complete: bool

    class Config:
        from_attributes = True


class SeedDataResponse(BaseModel):
    job_roles: list[dict]
    cities: list[dict]
    industries: list[dict]
    skills: list[dict]


class ResumeParseResponse(BaseModel):
    full_name: str | None = None
    email: str | None = None
    phone: str | None = None
    job_roles: list[str] = []
    skills: list[str] = []
    experience_years: int | None = None
    industries: list[str] = []
    locations: list[str] = []
    summary: str | None = None
