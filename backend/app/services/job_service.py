from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.job import Job
from app.core.exceptions import NotFoundException


class JobService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all(self, user_id: int, status: str | None = None, limit: int = 50, offset: int = 0) -> list[Job]:
        query = select(Job).where(Job.user_id == user_id).order_by(Job.match_score.desc().nullslast())
        if status:
            query = query.where(Job.status == status)
        result = await self.db.execute(query.limit(limit).offset(offset))
        return list(result.scalars().all())

    async def get_by_id(self, job_id: int, user_id: int) -> Job:
        result = await self.db.execute(select(Job).where(Job.id == job_id, Job.user_id == user_id))
        job = result.scalar_one_or_none()
        if not job:
            raise NotFoundException("Job")
        return job

    async def update_status(self, job_id: int, user_id: int, status: str) -> Job:
        job = await self.get_by_id(job_id, user_id)
        job.status = status
        await self.db.flush()
        return job
