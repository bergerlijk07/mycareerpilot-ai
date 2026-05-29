from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.job_criteria import JobSearchCriteria
from app.schemas.job_criteria import JobCriteriaCreate, JobCriteriaUpdate
from app.core.exceptions import NotFoundException


class JobCriteriaService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, user_id: int, data: JobCriteriaCreate) -> JobSearchCriteria:
        criteria = JobSearchCriteria(user_id=user_id, **data.model_dump())
        self.db.add(criteria)
        await self.db.flush()
        return criteria

    async def get_all(self, user_id: int) -> list[JobSearchCriteria]:
        result = await self.db.execute(select(JobSearchCriteria).where(JobSearchCriteria.user_id == user_id))
        return list(result.scalars().all())

    async def get_by_id(self, criteria_id: int, user_id: int) -> JobSearchCriteria:
        result = await self.db.execute(
            select(JobSearchCriteria).where(JobSearchCriteria.id == criteria_id, JobSearchCriteria.user_id == user_id)
        )
        criteria = result.scalar_one_or_none()
        if not criteria:
            raise NotFoundException("Job criteria")
        return criteria

    async def update(self, criteria_id: int, user_id: int, data: JobCriteriaUpdate) -> JobSearchCriteria:
        criteria = await self.get_by_id(criteria_id, user_id)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(criteria, field, value)
        await self.db.flush()
        return criteria

    async def delete(self, criteria_id: int, user_id: int) -> None:
        criteria = await self.get_by_id(criteria_id, user_id)
        await self.db.delete(criteria)
