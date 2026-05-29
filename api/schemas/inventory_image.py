from pydantic import BaseModel


class ImageIn(BaseModel):
    image_url: str


class ImageOut(ImageIn):
    id: int
    inventory_id: int
