from datetime import datetime
from typing import List

from pydantic import BaseModel, Field

from schemas.inventory_category import InventoryCatOut
from schemas.storage import StorageOut


class ShowInventoryImage(BaseModel):
    id: int
    image_url: str


class ShowSupplier(BaseModel):
    id: int
    company_name: str
    company_email: str


class CreateInventory(BaseModel):
    inventory_name: str
    quantity: int
    unit: str
    part_number: str | None = None
    dimensions: str | None = None
    inventory_cat_id: int
    weight: float | None = None
    brand: str | None = None
    supplier_id: int
    cost_price: float | None = None
    max_level: int | None = None
    min_level: int | None = None
    location_id: int
    description: str | None = None
    dimensions_unit: str = Field(default="cm", description="unit of the dimensions")
    weight_unit: str = Field(default="kg", description="unit of the weight")
    cost_currency: str = Field(default="GHC", description="currency for the cost price")


class InventoryOut(BaseModel):
    id: int
    displayname: str | None = None
    inventory_name: str
    quantity: int
    description: str | None = None
    unit: str
    part_number: str | None = None
    dimensions: str | None = None
    dimensions_unit: str
    inventory_category: InventoryCatOut
    weight: float | None = None
    weight_unit: str
    brand: str | None = None
    cost_price: float | None = None
    cost_currency: str
    max_level: int | None = None
    min_level: int | None = None
    location: StorageOut
    created_at: datetime
    images: List[ShowInventoryImage] = []
    supplier: ShowSupplier | None
