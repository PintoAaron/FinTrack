from datetime import date, datetime
from typing import List

from pydantic import BaseModel

from schemas.purchase_request import SimpleInventoryOut


class SimpleSupplierOut(BaseModel):
    id: int
    company_name: str
    company_email: str
    company_number: str | None = None


class QuotationItem(BaseModel):
    inventory_id: int
    quantity: int

    def to_dict(self):
        return {
            "inventory_id": self.inventory_id,
            "quantity": self.quantity,
        }


class QuotationItemOut(BaseModel):
    id: int
    inventory: SimpleInventoryOut
    quantity: int


class QuotationIn(BaseModel):
    purchase_request_id: int
    items: List[QuotationItem]


class CreateQuotation(BaseModel):
    purchase_request_id: int
    supplier_id: int = 1
    tax: float = 0.0
    total_amount: float = 0.0
    delivery_date: date = date.today()
    comments: str = "N/A"
    items: List[QuotationItem]
    status: str = "open"

    def to_dict(self):
        return {
            "purchase_request_id": self.purchase_request_id,
            "supplier_id": self.supplier_id,
            "tax": self.tax,
            "total_amount": self.total_amount,
            "delivery_date": self.delivery_date.isoformat(),
            "comments": self.comments,
            "items": [item.to_dict() for item in self.items],
            "status": self.status,
        }


class QuotationOut(BaseModel):
    id: int
    displayname: str | None = None
    purchase_request_id: int
    supplier: SimpleSupplierOut
    tax: float | None = None
    total_amount: float | None = None
    shipping_method: str | None = None
    shipping_terms: str | None = None
    delivery_date: date | None = None
    comments: str | None = None
    created_at: datetime
    status: str
    items: List[QuotationItemOut]


class SuccessResponse(BaseModel):
    detail: str
