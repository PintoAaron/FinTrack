from pydantic import BaseModel


class ShowInventory(BaseModel):
    id: int
    inventory_name: str | None = None
    part_number: str | None = None
    quantity: int | None = None


class ShowAsset(BaseModel):
    id: int
    asset_id: str
    asset_name: str


class RequisitionItemIn(BaseModel):
    inventory_id: int
    quantity: int
    asset_id: int
    technical_specification: str | None = None


class RequisitionItemOut(BaseModel):
    inventory: ShowInventory | None = None
    quantity: int
    asset: ShowAsset | None = None
    technical_specification: str | None = None
