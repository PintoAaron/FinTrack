from datetime import datetime

from pydantic import BaseModel, Field


class StorageIn(BaseModel):
    name: str
    storage_type: str = Field(default="Warehouse", description="Storage Type")
    location: str = Field(..., example="Ghana")
    town: str = Field(..., example="Accra")


class StorageOut(BaseModel):
    id: int
    name: str
    storage_type: str
    location: str
    town: str
    inventory_count: int = 0
    date_created: datetime

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "storage_type": self.storage_type,
            "location": self.location,
            "town": self.town,
            "inventory_count": self.inventory_count,
            "date_created": self.date_created.isoformat()
            if isinstance(self.date_created, datetime)
            else self.date_created,
        }
