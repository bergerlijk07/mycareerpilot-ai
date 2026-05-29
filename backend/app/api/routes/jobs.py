from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.dependencies import get_current_user_id
from app.schemas.job import JobResponse, JobDetailResponse, JobStatusUpdate
from app.services.job_service import JobService

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("", response_model=list[JobResponse])
async def list_jobs(
    status: str | None = None,
    limit: int = Query(50, le=100),
    offset: int = 0,
    user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    service = JobService(db)
    return await service.get_all(user_id, status=status, limit=limit, offset=offset)


@router.get("/{job_id}", response_model=JobDetailResponse)
async def get_job(job_id: int, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = JobService(db)
    return await service.get_by_id(job_id, user_id)


@router.put("/{job_id}/status", response_model=JobResponse)
async def update_job_status(job_id: int, data: JobStatusUpdate, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    service = JobService(db)
    return await service.update_status(job_id, user_id, data.status)
