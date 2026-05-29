from datetime import date, datetime
from typing import List

from pydantic import BaseModel

from schemas.purchase_request import SimpleInventoryOut


class SimpleSupplierOut(BaseModel):
    id: int
    company_name: str
    company_email: str
    company_number: str | None = None


class PurchaseOrderItemIn(BaseModel):
    inventory_id: int
    quantity: int
    rate: float
    amount: float

    def to_dict(self):
        return {
            "inventory_id": self.inventory_id,
            "quantity": self.quantity,
            "rate": self.rate,
            "amount": self.amount,
        }


class PurchaseOrderItemOut(BaseModel):
    id: int
    inventory: SimpleInventoryOut
    quantity: int
    quantity_received: int
    rate: float
    amount: float
    status: str


class PurchaseOrderIn(BaseModel):
    purchase_request_id: int
    supplier_id: int
    tax: float | None = 0.0
    total_amount: float = 0.0
    shipping_method: str | None = None
    shipping_terms: str | None = None
    delivery_date: date = date.today()
    comments: str | None = None
    items: List[PurchaseOrderItemIn]
    status: str = "open"

    def to_dict(self):
        return {
            "purchase_request_id": self.purchase_request_id,
            "supplier_id": self.supplier_id,
            "tax": self.tax,
            "total_amount": self.total_amount,
            "shipping_method": self.shipping_method,
            "shipping_terms": self.shipping_terms,
            "delivery_date": self.delivery_date.isoformat(),
            "comments": self.comments,
            "items": [item.to_dict() for item in self.items],
            "status": self.status,
        }


class CreatePurchaseOrder(PurchaseOrderIn):
    quotation_id: int

    def to_dict(self):
        dict = super().to_dict()
        dict["quotation_id"] = self.quotation_id
        return dict


class UpdatePurchaseOrder(BaseModel):
    id: int
    inventory_id: int
    quantity_received: int


class PurchaseOrderOut(BaseModel):
    id: int
    displayname: str | None = None
    quotation_id: int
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
    items: List[PurchaseOrderItemOut]


class SimplePurcaseOrderOut(BaseModel):
    id: int
    displayname: str | None = None
    items: List[PurchaseOrderItemOut]


class SuccessResponse(BaseModel):
    detail: str
