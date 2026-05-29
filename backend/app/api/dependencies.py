from fastapi import Depends, Header
from app.core.security import SecurityService
from app.core.exceptions import UnauthorizedException


async def get_current_user_id(authorization: str = Header(...)) -> int:
    if not authorization.startswith("Bearer "):
        raise UnauthorizedException()
    token = authorization.removeprefix("Bearer ")
    payload = SecurityService.decode_token(token)
    if not payload or payload.get("type") != "access":
        raise UnauthorizedException()
    return int(payload["sub"])
