from datetime import datetime
from enum import Enum
from typing import List

from pydantic import BaseModel, Field

from schemas.user import UserOut


class QuotationOut(BaseModel):
    id: int
    created_at: datetime


class PurchaseRequestStatus(str, Enum):
    NEW = "New"
    PENDING = "Pending"
    APPROVED = "Approved"
    REJECTED = "Rejected"
    CANCELLED = "Cancelled"
    CLOSED = "Closed"
    DECLINED = "Declined"


class SimpleInventoryOut(BaseModel):
    id: int
    inventory_name: str
    part_number: str | None = None
    quantity: int


class SimpleAssetOut(BaseModel):
    id: int
    asset_id: str
    asset_name: str


class PurchaseRequestItemIn(BaseModel):
    inventory_id: int = Field(...)
    quantity: int = Field(...)
    asset_id: int = Field(...)
    technical_specification: str | None = None


class PurchaseRequestItemOut(BaseModel):
    id: int
    inventory: SimpleInventoryOut
    quantity: int
    asset: SimpleAssetOut
    technical_specification: str | None = None
    activity: str | None = None


class PurchaseRequestIn(BaseModel):
    description: str | None = None
    items: List[PurchaseRequestItemIn]


class CreatePurchaseRequest(BaseModel):
    user_id: int | None = None
    description: str | None = None
    items: List[PurchaseRequestItemIn]


class PurchaseRequestOut(BaseModel):
    id: int
    displayname: str | None = None
    user: UserOut
    description: str | None = None
    status: str
    created_at: datetime
    items: List[PurchaseRequestItemOut]
    quotations: List[QuotationOut] = []


class UpdatePurchaseRequest(BaseModel):
    description: str | None = None
    items: List[PurchaseRequestItemIn]
