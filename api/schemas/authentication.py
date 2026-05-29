from datetime import datetime
from typing import List

from pydantic import BaseModel, EmailStr

from schemas.role_permissions import PermissionBase
from schemas.user import UserBase


class LoginSchema(BaseModel):
    email: EmailStr
    password: str


class LoginOut(BaseModel):
    access_token: str
    refresh_token: str
    access_expiry_time: datetime
    refresh_expiry_time: datetime
    user: UserBase
    permissions: List[PermissionBase]


class ChangePassword(BaseModel):
    old_password: str
    new_password: str


class SendMail(BaseModel):
    email: EmailStr


class ResetPassword(BaseModel):
    secret_token: str
    password: str
    confirm: str


class RefreshTokenIn(BaseModel):
    refresh_token: str


class RefreshTokenOut(BaseModel):
    access_token: str
    refresh_token: str
    access_expiry_time: datetime
    refresh_expiry_time: datetime
