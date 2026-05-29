from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from schemas.department import DeptOut
from schemas.role import RoleOut


class UserBase(BaseModel):
    id: int
    user_name: str
    email: EmailStr
    created_at: datetime
    is_verified: bool | None = None
    role_play: RoleOut | None
    dept: DeptOut
    status: str


class CreateUser(BaseModel):
    user_name: str
    email: EmailStr
    password: str | None = None
    department_id: int
    role_id: int
    status: str | None = Field(default="Active")


class UserOut(BaseModel):
    id: int
    user_name: str
    email: EmailStr


class EditUser(BaseModel):
    user_name: str
    email: EmailStr
    role_id: int
    department_id: int
    status: str | None = Field(default="Active")
