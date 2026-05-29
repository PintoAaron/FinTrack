from datetime import date, datetime
from typing import List

from pydantic import BaseModel, Field

from schemas.asset_category import AssetCatOut


class CreateAsset(BaseModel):
    asset_id: str
    asset_name: str
    description: str | None = None
    purchase_date: date = Field(default=date.today(), description="Date of Purchase")
    asset_cat_id: int
    manufacturer: str | None = None
    brand: str | None = None
    asset_user: str | None = None
    supplier_id: int
    cost_price: float
    cost_currency: str | None = Field(default="GHC", description="Currency of Cost")


class ShowAssetImage(BaseModel):
    id: int
    image_url: str


class ShowSupplier(BaseModel):
    id: int
    company_name: str


class AssetOut(BaseModel):
    id: int
    displayname: str | None = None
    asset_id: str
    asset_name: str
    description: str | None = None
    purchase_date: date
    asset_category: AssetCatOut
    manufacturer: str | None = None
    brand: str | None = None
    supplier: ShowSupplier | None
    asset_user: str | None = None
    cost_price: float
    cost_currency: str | None
    images: List[ShowAssetImage] = []
    created_at: datetime
