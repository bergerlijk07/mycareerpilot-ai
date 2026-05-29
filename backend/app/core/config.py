from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "MyCareerPilot AI"
    APP_ENV: str = "development"
    DEBUG: bool = False
    SECRET_KEY: str = "change-me-in-production"
    API_PREFIX: str = "/api/v1"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/careerpilot"
    DATABASE_SYNC_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/careerpilot"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # AWS (profile-based auth)
    AWS_REGION: str = "us-west-2"
    AWS_PROFILE: str = "default"
    S3_BUCKET_NAME: str = "mycareerpilot-documents"
    BEDROCK_MODEL_ID: str = "us.anthropic.claude-sonnet-4-20250514"

    # Auth
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Google OAuth
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "http://localhost:8000/api/v1/auth/google/callback"

    # Email
    SES_SENDER_EMAIL: str = "noreply@mycareerpilot.ai"

    # Worker thresholds
    NIGHTLY_RUN_HOUR: int = 23
    NIGHTLY_RUN_MINUTE: int = 30
    MAX_JOBS_PER_CRITERIA: int = 20
    MIN_SCORE_TO_SAVE: int = 60
    MIN_SCORE_FOR_OPTIMIZATION: int = 70
    MIN_SCORE_FOR_ALERT: int = 80

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
