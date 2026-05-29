from datetime import datetime

from pydantic import BaseModel


class InventoryCatIn(BaseModel):
    inventory_category_name: str


class InventoryCatOut(BaseModel):
    id: int
    inventory_category_name: str
    inventory_count: int = 0
    created_at: datetime

    def to_dict(self):
        return {
            "id": self.id,
            "inventory_category_name": self.inventory_category_name,
            "inventory_count": self.inventory_count,
            "created_at": self.created_at.isoformat()
            if isinstance(self.created_at, datetime)
            else self.created_at,
        }
