from pydantic import BaseModel, Field


class PermissionBase(BaseModel):
    field: str
    read: bool = Field(default=True)
    write: bool = Field(default=False)
    update: bool = Field(default=False)
    delete: bool = Field(default=False)


class PermissionIn(BaseModel):
    role_id: int
    field: str
    read: bool = Field(default=True)
    write: bool = Field(default=False)
    update: bool = Field(default=False)
    delete: bool = Field(default=False)


class PermissionOut(BaseModel):
    role_id: int
    field: str
    read: bool
    write: bool
    update: bool
    delete: bool
