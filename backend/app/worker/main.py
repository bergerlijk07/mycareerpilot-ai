"""Nightly job worker — processes a batch of users (fan-out from Lambda coordinator).

Env vars set by the coordinator:
  BATCH_OFFSET  – starting row offset for user query
  BATCH_SIZE    – number of users to process in this task
"""

import asyncio
import hashlib
import os
import structlog
from datetime import datetime, timezone

from sqlalchemy import select, func

from app.core.database import async_session_factory
from app.core.config import settings
from app.models.user import User
from app.models.resume import Resume
from app.models.job_criteria import JobSearchCriteria
from app.models.job import Job
from app.models.job_run_log import JobRunLog
from app.ai.agent import MyCareerPilotAgent
from app.services.notification_service import NotificationService

logger = structlog.get_logger()

CONCURRENCY = int(os.environ.get("CONCURRENCY", "15"))


class NightlyJobWorker:
    def __init__(self):
        self.agent = MyCareerPilotAgent()
        self.notification_service = NotificationService()

    async def run(self):
        batch_offset = int(os.environ.get("BATCH_OFFSET", "0"))
        batch_size = int(os.environ.get("BATCH_SIZE", "100"))

        logger.info("nightly_worker_started", batch_offset=batch_offset, batch_size=batch_size)

        async with async_session_factory() as db:
            users = (
                await db.execute(
                    select(User)
                    .where(User.is_active == True)  # noqa: E712
                    .order_by(User.id)
                    .offset(batch_offset)
                    .limit(batch_size)
                )
            ).scalars().all()

        semaphore = asyncio.Semaphore(CONCURRENCY)

        async def _process_with_limit(user: User):
            async with semaphore:
                await self._process_user(user)

        await asyncio.gather(*[_process_with_limit(u) for u in users])
        logger.info("nightly_worker_completed", users_processed=len(users))

    async def _process_user(self, user: User):
        async with async_session_factory() as db:
            started_at = datetime.now(timezone.utc)
            run_log = JobRunLog(user_id=user.id, status="RUNNING", started_at=started_at)
            db.add(run_log)
            await db.flush()

            try:
                criteria_list = (await db.execute(
                    select(JobSearchCriteria).where(
                        JobSearchCriteria.user_id == user.id,
                        JobSearchCriteria.is_active == True,  # noqa: E712
                    )
                )).scalars().all()

                resume = (await db.execute(
                    select(Resume).where(Resume.user_id == user.id, Resume.is_primary == True)  # noqa: E712
                )).scalar_one_or_none()

                if not resume or not resume.candidate_profile:
                    run_log.status = "SKIPPED"
                    run_log.error_message = "No primary resume with parsed profile"
                    run_log.completed_at = datetime.now(timezone.utc)
                    await db.commit()
                    return

                total_found = 0
                total_saved = 0
                total_resumes = 0
                total_covers = 0
                alert_jobs: list[dict] = []

                for criteria in criteria_list:
                    jobs = await self._search_jobs(criteria)
                    total_found += len(jobs)

                    for job_data in jobs[: settings.MAX_JOBS_PER_CRITERIA]:
                        job_hash = hashlib.sha256(f"{job_data['url']}_{user.id}".encode()).hexdigest()
                        existing = (await db.execute(
                            select(Job).where(Job.user_id == user.id, Job.job_hash == job_hash)
                        )).scalar_one_or_none()
                        if existing:
                            continue

                        result = await self.agent.process_job(resume.candidate_profile, job_data["description"], 0)
                        score = result.get("match_score", 0) if isinstance(result, dict) else 0

                        if score < settings.MIN_SCORE_TO_SAVE:
                            continue

                        job = Job(
                            user_id=user.id, criteria_id=criteria.id, job_title=job_data["title"],
                            company_name=job_data.get("company"), location=job_data.get("location"),
                            job_description=job_data["description"], job_url=job_data["url"],
                            match_score=score, job_hash=job_hash, status="DISCOVERED",
                        )
                        db.add(job)
                        total_saved += 1

                        if score >= settings.MIN_SCORE_FOR_OPTIMIZATION:
                            total_resumes += 1
                            total_covers += 1

                        if score >= settings.MIN_SCORE_FOR_ALERT:
                            alert_jobs.append({
                                "title": job_data["title"],
                                "company": job_data.get("company", ""),
                                "score": score,
                                "url": job_data["url"],
                            })

                if alert_jobs:
                    await self.notification_service.send_high_match_alert(user.email, alert_jobs)

                run_log.status = "COMPLETED"
                run_log.jobs_found = total_found
                run_log.jobs_saved = total_saved
                run_log.resumes_generated = total_resumes
                run_log.cover_letters_generated = total_covers
                run_log.alerts_sent = 1 if alert_jobs else 0
                run_log.completed_at = datetime.now(timezone.utc)
                await db.commit()

            except Exception as e:
                run_log.status = "FAILED"
                run_log.error_message = str(e)[:500]
                run_log.completed_at = datetime.now(timezone.utc)
                await db.commit()
                logger.error("nightly_worker_user_failed", user_id=user.id, error=str(e))

    async def _search_jobs(self, criteria: JobSearchCriteria) -> list[dict]:
        """Placeholder: integrate with job source adapters."""
        # TODO: Implement job source adapter integration
        return []

    @staticmethod
    async def get_active_user_count() -> int:
        """Used by the Lambda coordinator to determine batch count."""
        async with async_session_factory() as db:
            result = await db.execute(select(func.count(User.id)).where(User.is_active == True))  # noqa: E712
            return result.scalar_one()


if __name__ == "__main__":
    worker = NightlyJobWorker()
    asyncio.run(worker.run())
