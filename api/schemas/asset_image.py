from pydantic import BaseModel


class ImageIn(BaseModel):
    image_url: str


class UpdateImage(BaseModel):
    id: int


class ImageOut(BaseModel):
    id: int
    asset_id: int
    image_url: str
