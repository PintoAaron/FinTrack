from datetime import datetime, date
from typing import List, Optional

from pydantic import BaseModel

from schemas.supplier import SimpleSupplierOut
from schemas.client import SimpleClientOut
from schemas.purchase_order import SimplePurcaseOrderOut


class AccountReceivableItemIn(BaseModel):
    name: str
    quantity: int
    unit_price: float
    amount: float


class AccountReceivableItemOut(BaseModel):
    id: int
    name: str
    quantity: int
    unit_price: float
    amount: float


class AccountReceivableIn(BaseModel):
    client_id: int
    summary: str
    total_amount: float
    tax: float
    items: List[AccountReceivableItemIn]


class UpdateAccountPayable(BaseModel):
    amount_paid: float


class UpdateAccountReceivable(BaseModel):
    amount_paid: float


class AccountPayableOut(BaseModel):
    id: int
    displayname: str
    summary: str | None = None
    total_amount: float
    tax: float
    status: str
    amount_paid: float
    supplier: SimpleSupplierOut
    purchase_order: SimplePurcaseOrderOut
    created_at: datetime


class AccountReceivableOut(BaseModel):
    id: int
    displayname: str
    summary: str | None = None
    total_amount: float
    tax: float
    status: str
    amount_paid: float
    client: SimpleClientOut
    items: List[AccountReceivableItemOut]
    created_at: datetime


class AccountSettingsOut(BaseModel):
    fiscal_year_start: date
    fiscal_year_end: date
    currency: str
    payable_invoice_prefix: str
    receivable_invoice_prefix: str


class AccountSettingsIn(BaseModel):
    fiscal_year_start: Optional[date] = None
    fiscal_year_end: Optional[date] = None
    currency: Optional[str] = None
    payable_invoice_prefix: Optional[str] = None
    receivable_invoice_prefix: Optional[str] = None