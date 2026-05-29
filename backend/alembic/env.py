from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context
from app.core.config import settings
from app.models.base import Base

# Import all models so autogenerate detects them
from app.models.user import User
from app.models.resume import Resume
from app.models.job_criteria import JobSearchCriteria
from app.models.job import Job
from app.models.optimized_resume import OptimizedResume
from app.models.cover_letter import CoverLetter
from app.models.salary_insight import SalaryInsight
from app.models.job_run_log import JobRunLog
from app.models.onboarding_profile import UserOnboardingProfile
from app.models.seed_data import SeedJobRole, SeedCity, SeedIndustry, SeedSkill
from app.models.testimonial import Testimonial

config = context.config
config.set_main_option("sqlalchemy.url", settings.DATABASE_SYNC_URL)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    context.configure(url=settings.DATABASE_SYNC_URL, target_metadata=target_metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
