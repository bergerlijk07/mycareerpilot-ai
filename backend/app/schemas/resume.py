from datetime import datetime
from pydantic import BaseModel


class ResumeResponse(BaseModel):
    id: int
    file_name: str
    s3_url: str
    candidate_profile: dict | None
    is_primary: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ResumeUploadResponse(BaseModel):
    id: int
    file_name: str
    message: str = "Resume uploaded successfully"
