from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.onboarding_profile import UserOnboardingProfile
from app.models.seed_data import SeedJobRole, SeedCity, SeedIndustry, SeedSkill
from app.schemas.onboarding import OnboardingProfileSave


class OnboardingService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_seed_data(self) -> dict:
        roles = (await self.db.execute(select(SeedJobRole).where(SeedJobRole.is_active == True))).scalars().all()
        cities = (await self.db.execute(select(SeedCity).where(SeedCity.is_active == True))).scalars().all()
        industries = (await self.db.execute(select(SeedIndustry).where(SeedIndustry.is_active == True))).scalars().all()
        skills = (await self.db.execute(select(SeedSkill).where(SeedSkill.is_active == True))).scalars().all()
        return {
            "job_roles": [{"id": r.id, "name": r.name, "category": r.category} for r in roles],
            "cities": [{"id": c.id, "name": c.name, "state": c.state, "country": c.country} for c in cities],
            "industries": [{"id": i.id, "name": i.name} for i in industries],
            "skills": [{"id": s.id, "name": s.name, "category": s.category} for s in skills],
        }

    async def get_profile(self, user_id: int) -> UserOnboardingProfile | None:
        result = await self.db.execute(select(UserOnboardingProfile).where(UserOnboardingProfile.user_id == user_id))
        return result.scalar_one_or_none()

    async def save_profile(self, user_id: int, data: OnboardingProfileSave, complete: bool = False) -> UserOnboardingProfile:
        profile = await self.get_profile(user_id)
        if not profile:
            profile = UserOnboardingProfile(user_id=user_id)
            self.db.add(profile)

        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(profile, field, value)

        if complete:
            profile.is_onboarding_complete = True

        await self.db.flush()
        return profile
