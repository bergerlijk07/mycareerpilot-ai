from app.core.aws import get_aws_client
from app.core.config import settings


class S3Service:
    def __init__(self):
        self.client = get_aws_client("s3")
        self.bucket = settings.S3_BUCKET_NAME

    async def upload(self, key: str, content: bytes, content_type: str | None = None) -> str:
        params = {"Bucket": self.bucket, "Key": key, "Body": content}
        if content_type:
            params["ContentType"] = content_type
        self.client.put_object(**params)
        return f"s3://{self.bucket}/{key}"

    async def generate_presigned_url(self, key: str, expires_in: int = 3600) -> str:
        return self.client.generate_presigned_url(
            "get_object", Params={"Bucket": self.bucket, "Key": key}, ExpiresIn=expires_in
        )

    async def delete(self, key: str) -> None:
        self.client.delete_object(Bucket=self.bucket, Key=key)
