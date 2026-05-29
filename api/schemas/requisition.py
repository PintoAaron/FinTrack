import enum
from datetime import datetime
from typing import List

from pydantic import BaseModel, Field

from schemas.requisition_item import RequisitionItemIn, RequisitionItemOut
from schemas.storage import StorageOut
from schemas.user import UserOut


class SimpleInventoryOut(BaseModel):
    id: int
    inventory_name: str
    part_number: str


class ConsumptionSheetItemIn(BaseModel):
    inventory_id: int
    quantity: int
    quantity_used: int


class ConsumptionSheetItemOut(BaseModel):
    id: int
    inventory: SimpleInventoryOut
    quantity: int
    quantity_used: int


class UpdateConsumptionSheetItem(BaseModel):
    id: int
    inventory_id: int
    quantity: int
    quantity_used: int


class ConsumptionSheetIn(BaseModel):
    items: List[ConsumptionSheetItemIn]


class UpdateConsumptionSheet(BaseModel):
    items: List[UpdateConsumptionSheetItem]


class ConsumptionSheetOut(BaseModel):
    id: int
    items: List[ConsumptionSheetItemOut]
    created_at: datetime


class RequestStatus(str, enum.Enum):
    NEW = "New"
    PENDING = "Pending"
    APPROVED = "Approved"
    REJECTED = "Rejected"
    CANCELLED = "Cancelled"
    COMPLETED = "Completed"
    CLOSED = "Closed"
    RELEASED = "Released"


class RequestIn(BaseModel):
    items: List[RequisitionItemIn]
    description: str | None = None
    destination_id: int


class CreateRequest(BaseModel):
    user_id: int
    items: List[RequisitionItemIn]
    description: str | None = None
    destination_id: int
    status: str = Field(default="New")


class UpdateRequest(BaseModel):
    items: List[RequisitionItemIn]
    description: str | None = None
    destination_id: int
    status: RequestStatus
    comment: str | None = None


class RequestOut(BaseModel):
    id: int
    displayname: str | None = None
    items: List[RequisitionItemOut]
    status: str
    description: str | None = None
    user: UserOut
    destination: StorageOut
    created_at: datetime
    comment: str | None = None
    has_returns: bool | None = None
    consumption_sheet: List[ConsumptionSheetOut] | None = None
