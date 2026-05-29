from datetime import datetime

from pydantic import BaseModel


class AssetCatBase(BaseModel):
    asset_category_name: str


class AssetCatOut(BaseModel):
    id: int
    asset_category_name: str
    asset_count: int = 0
    created_at: datetime

    def to_dict(self):
        return {
            "id": self.id,
            "asset_category_name": self.asset_category_name,
            "asset_count": self.asset_count,
            "created_at": self.created_at.isoformat()
            if isinstance(self.created_at, datetime)
            else self.created_at,
        }


class DeleteResponse(BaseModel):
    detail: str


class UpdateResponse(BaseModel):
    detail: str


class SuccessResponse(BaseModel):
    detail: str
