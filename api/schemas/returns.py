from datetime import datetime
from typing import List

from pydantic import BaseModel, Field

from schemas.return_items import ReturnItemIn, ReturnItemOut
from schemas.storage import StorageOut
from schemas.user import UserOut


class ReturnIn(BaseModel):
    items: List[ReturnItemIn]
    source_id: int
    destination_id: int
    description: str | None = None
    comment: str | None = None


class CreateReturn(ReturnIn):
    status: str = Field(default="New")
    user_id: int


class UpdateReturn(BaseModel):
    items: List[ReturnItemIn]
    source_id: int
    destination_id: int
    description: str | None = None
    comment: str | None = None
    status: str = Field(default="New")


class ReturnOut(BaseModel):
    id: int
    displayname: str | None = None
    items: List[ReturnItemOut]
    source: StorageOut
    destination: StorageOut
    description: str | None = None
    comment: str | None = None
    user: UserOut
    status: str
    created_at: datetime
