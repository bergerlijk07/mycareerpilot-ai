from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.dependencies import get_current_user_id
from app.schemas.job_criteria import JobCriteriaCreate, JobCriteriaUpdate, JobCriteriaResponse
from app.services.job_criteria_service import JobCriteriaService

router = APIRouter(prefix="/job-criteria", tags=["job-criteria"])


@router.post("", response_model=JobCriteriaResponse, status_code=201)
async def create_criteria(data: JobCriteriaCreate, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = JobCriteriaService(db)
    return await service.create(user_id, data)


@router.get("", response_model=list[JobCriteriaResponse])
async def list_criteria(user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = JobCriteriaService(db)
    return await service.get_all(user_id)


@router.put("/{criteria_id}", response_model=JobCriteriaResponse)
async def update_criteria(criteria_id: int, data: JobCriteriaUpdate, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = JobCriteriaService(db)
    return await service.update(criteria_id, user_id, data)


@router.delete("/{criteria_id}", status_code=204)
async def delete_criteria(criteria_id: int, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = JobCriteriaService(db)
    await service.delete(criteria_id, user_id)
