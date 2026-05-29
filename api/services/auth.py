from datetime import datetime, timedelta

from fastapi import HTTPException, Request, status
from fastapi.security import HTTPBearer
from fastapi.security.http import HTTPAuthorizationCredentials
from jose import ExpiredSignatureError, JWTError, jwt
from passlib.context import CryptContext

from services.config import settings
from utils.log import Log

logger = Log(__name__)


class AuthService:
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

    @classmethod
    def hash(cls, password: str) -> str:
        return cls.pwd_context.hash(password)

    @classmethod
    def verify(cls, password: str, hashed_password: str) -> bool:
        return cls.pwd_context.verify(password, hashed_password)

    @classmethod
    def create_access_token(cls, data: dict) -> str:
        to_encode = data.copy()
        expiry_time = datetime.utcnow() + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
        expiry_time_str = expiry_time.isoformat(timespec="microseconds") + "Z"
        to_encode.update(
            {
                "exp": expiry_time,
            }
        )
        encoded_jwt = jwt.encode(
            to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM
        )
        return encoded_jwt, expiry_time_str

    @classmethod
    def create_refresh_token(cls, data: dict) -> str:
        to_encode = data.copy()
        expiry_time = datetime.utcnow() + timedelta(
            minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES
        )
        expiry_time_str = expiry_time.isoformat(timespec="microseconds") + "Z"
        to_encode.update(
            {
                "exp": expiry_time,
            }
        )
        encoded_jwt = jwt.encode(
            to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM
        )
        return encoded_jwt, expiry_time_str

    @classmethod
    def reset_password_token(cls, email: str) -> str:
        data = {"sub": email, "exp": datetime.utcnow() + timedelta(minutes=10)}
        try:
            token = jwt.encode(data, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
            return token
        except JWTError as e:
            logger.error(f"Error creating reset_password token: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Could not create token",
            )

    @classmethod
    def decode_token(cls, token: str):
        try:
            payload = jwt.decode(
                token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
            )
            return payload
        except ExpiredSignatureError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token has expired",
            )
        except JWTError as e:
            logger.error(f"Error decoding token: {e}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
            )

    @classmethod
    def decode_reset_password_token(cls, token: str):
        payload = cls.decode_token(token)
        try:
            email: str = payload.get("sub")
            return email
        except AttributeError as e:
            logger.error(f"Error decoding reset_password token: {e}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
            )
        except KeyError as e:
            logger.error(f"Error decoding reset_password token: {e}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
            )


class IsAuthenticated(HTTPBearer):
    def __init__(self, auto_error: bool = True):
        super(IsAuthenticated, self).__init__(auto_error=auto_error)

    async def __call__(self, request: Request):
        credentials: HTTPAuthorizationCredentials = await super(
            IsAuthenticated, self
        ).__call__(request)
        if credentials:
            payload = AuthService.decode_token(credentials.credentials)
            return payload

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
        )

    def validate_user_type(self, types: list, user: dict):
        try:
            if user["role_play"]["role_name"] not in types:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Not authorized to perform this action",
                )
            return user
        except KeyError as e:
            logger.error(f"Error validating user type: {e}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Not authorized to perform this action",
            )


async def get_token_payload(request: Request) -> dict:
    auth_scheme = IsAuthenticated()
    try:
        payload = await auth_scheme.__call__(request)
        return payload
    except JWTError as e:
        logger.error(f"Error decoding get_token_payload token: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
