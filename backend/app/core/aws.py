import boto3
from app.core.config import settings


def get_aws_session() -> boto3.Session:
    """Create AWS session. Uses profile if set, otherwise falls back to env vars/instance role."""
    if settings.AWS_PROFILE:
        return boto3.Session(profile_name=settings.AWS_PROFILE, region_name=settings.AWS_REGION)
    return boto3.Session(region_name=settings.AWS_REGION)


def get_aws_client(service: str):
    return get_aws_session().client(service)
