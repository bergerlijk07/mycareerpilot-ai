from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.testimonial import Testimonial
from app.models.user import User

router = APIRouter(prefix="/public", tags=["public"])


@router.get("/stats")
async def get_public_stats(db: AsyncSession = Depends(get_db)):
    user_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    return {"user_count": user_count}


@router.get("/testimonials")
async def get_testimonials(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Testimonial).where(Testimonial.is_active == True).order_by(Testimonial.created_at.desc()).limit(6))
    testimonials = result.scalars().all()
    return [{"name": t.name, "role": t.role, "text": t.text, "rating": t.rating} for t in testimonials]
