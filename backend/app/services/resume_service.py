import hashlib
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import UploadFile
from app.models.resume import Resume
from app.core.exceptions import NotFoundException
from app.services.s3_service import S3Service


class ResumeService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.s3 = S3Service()

    async def upload(self, user_id: int, file: UploadFile) -> Resume:
        content = await file.read()
        s3_key = f"resumes/{user_id}/{file.filename}"
        s3_url = await self.s3.upload(s3_key, content, file.content_type)
        resume = Resume(user_id=user_id, file_name=file.filename, s3_url=s3_url, is_primary=True)
        self.db.add(resume)
        await self.db.flush()
        return resume

    async def get_all(self, user_id: int) -> list[Resume]:
        result = await self.db.execute(select(Resume).where(Resume.user_id == user_id))
        return list(result.scalars().all())

    async def get_by_id(self, resume_id: int, user_id: int) -> Resume:
        result = await self.db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id))
        resume = result.scalar_one_or_none()
        if not resume:
            raise NotFoundException("Resume")
        return resume

    async def update_profile(self, resume_id: int, user_id: int, candidate_profile: dict) -> Resume:
        resume = await self.get_by_id(resume_id, user_id)
        resume.candidate_profile = candidate_profile
        await self.db.flush()
        return resume
