import base64
import json
from datetime import datetime
from typing import List

from fastapi import (APIRouter, Depends, File, Form, HTTPException, UploadFile,
                     status)
from sqlalchemy.orm import Session

from cron.task import delete_cloud_images_task, upload_inventory_images_task
from database.connection import get_db
from model import models
from schemas.asset_category import DeleteResponse
from schemas.inventory import CreateInventory, InventoryOut
from services.auth import IsAuthenticated, get_token_payload
from utils.checker import check_if_user_is_permitted
from utils.log import Log

logger = Log(__name__)


router = APIRouter(prefix="/inventories", tags=["INVENTORY"])

model = "inventory"


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[InventoryOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_inventories(db: Session = Depends(get_db)):
    inventory = (
        db.query(models.Inventory)
        .filter_by(is_active=True)
        .order_by(models.Inventory.created_at.desc())
        .all()
    )
    return inventory


@router.get(
    "/{id}", response_model=InventoryOut, dependencies=[Depends(IsAuthenticated())]
)
def get_inventory(id: int, db: Session = Depends(get_db)):
    inventory = (
        db.query(models.Inventory)
        .filter(models.Inventory.id == id, models.Inventory.is_active == True)
        .first()
    )

    if not inventory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unkown Inventory - Inventory does not exist",
        )

    return inventory


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=InventoryOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_inventory(
    inventory_name: str = Form(None),
    quantity: int = Form(None),
    unit: str = Form(None),
    part_number: str = Form(None),
    dimensions: str = Form(None),
    inventory_cat_id: int = Form(None),
    weight: float = Form(None),
    brand: str = Form(None),
    supplier_id: int = Form(None),
    cost_price: float = Form(None),
    max_level: int = Form(None),
    min_level: int = Form(None),
    location_id: int = Form(None),
    description: str = Form(None),
    dimensions_unit: str = Form(default="cm"),
    weight_unit: str = Form(default="kg"),
    cost_currency: str = Form(default="GHC"),
    images: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="write")

    item = CreateInventory(
        inventory_name=inventory_name,
        quantity=quantity,
        unit=unit,
        part_number=part_number,
        dimensions=dimensions,
        inventory_cat_id=inventory_cat_id,
        weight=weight,
        brand=brand,
        supplier_id=supplier_id,
        cost_price=cost_price,
        max_level=max_level,
        min_level=min_level,
        location_id=location_id,
        description=description,
        dimensions_unit=dimensions_unit,
        weight_unit=weight_unit,
        cost_currency=cost_currency,
    )

    if not item.inventory_name.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Error - Inventory name cannot be empty",
        )

    if item.cost_price <= 0:
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Invalid Cost Price - Cost price must be greater than 0",
        )

    inventory_cat = (
        db.query(models.Inventory_Category)
        .filter(
            models.Inventory_Category.id == item.inventory_cat_id,
            models.Inventory_Category.is_active == True,
        )
        .first()
    )

    if not inventory_cat:
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Unknown Inventory Category - Category does not exist",
        )
    if (
        db.query(models.Inventory)
        .filter(
            models.Inventory.part_number == item.part_number,
            models.Inventory.is_active == True,
        )
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail=f"Error - Inventory with part number {item.part_number} already exists",
        )

    if (
        not db.query(models.Supplier)
        .filter(
            models.Supplier.id == item.supplier_id, models.Supplier.is_active == True
        )
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Unknown Supplier - Supplier does not exist",
        )

    if (
        not db.query(models.Storage)
        .filter(models.Storage.id == item.location_id, models.Storage.is_active == True)
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Unknown Storage Site - Storage Site does not exist",
        )

    displayname = models.Inventory.generate_displayname(datetime.now())

    new_inventory = models.Inventory(**item.model_dump(), displayname=displayname)

    db.add(new_inventory)
    db.commit()
    db.refresh(new_inventory)

    if images:
        image_data = []
        for image in images:
            content = image.file.read()
            image_data.append(
                {
                    "filename": image.filename,
                    "content_type": image.content_type,
                    "content": base64.b64encode(content).decode("utf-8"),
                }
            )
        upload_inventory_images_task.delay(
            inventory_id=new_inventory.id, images=image_data
        )
    logger.info(
        f"{payload.get('username')} created inventory: {new_inventory.inventory_name}"
    )
    return new_inventory


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=InventoryOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_inventory(
    id: int,
    inventory_name: str = Form(None),
    quantity: int = Form(None),
    unit: str = Form(None),
    part_number: str = Form(None),
    dimensions: str = Form(None),
    inventory_cat_id: int = Form(None),
    weight: float = Form(None),
    brand: str = Form(None),
    supplier_id: int = Form(None),
    cost_price: float = Form(None),
    max_level: int = Form(None),
    min_level: int = Form(None),
    location_id: int = Form(None),
    description: str = Form(None),
    dimensions_unit: str = Form(default="cm"),
    weight_unit: str = Form(default="kg"),
    cost_currency: str = Form(default="GHC"),
    image_urls: str = Form(None),
    images: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="update")

    if image_urls:
        try:
            image_urls = json.loads(image_urls)
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid json format",
            )

    updated_inventory = CreateInventory(
        inventory_name=inventory_name,
        quantity=quantity,
        unit=unit,
        part_number=part_number,
        dimensions=dimensions,
        inventory_cat_id=inventory_cat_id,
        weight=weight,
        brand=brand,
        supplier_id=supplier_id,
        cost_price=cost_price,
        max_level=max_level,
        min_level=min_level,
        location_id=location_id,
        description=description,
        dimensions_unit=dimensions_unit,
        weight_unit=weight_unit,
        cost_currency=cost_currency,
    )

    inventory_query = db.query(models.Inventory).filter(
        models.Inventory.id == id, models.Inventory.is_active == True
    )
    n_inventory = inventory_query.first()

    if not n_inventory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Inventory - Inventory does not exist",
        )

    inventory_cat = (
        db.query(models.Inventory_Category)
        .filter(
            models.Inventory_Category.id == updated_inventory.inventory_cat_id,
            models.Inventory_Category.is_active == True,
        )
        .first()
    )

    if not inventory_cat:
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Unknown Inventory Category - Category does not exist",
        )

    if (
        not db.query(models.Supplier)
        .filter(
            models.Supplier.id == updated_inventory.supplier_id,
            models.Supplier.is_active == True,
        )
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Unknown Supplier - Supplier does not exist",
        )

    if (
        not db.query(models.Storage)
        .filter(
            models.Storage.id == updated_inventory.location_id,
            models.Storage.is_active == True,
        )
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Unknown Storage Site - Storage Site does not exist",
        )

    image_data = []
    if images:
        for image in images:
            content = image.file.read()
            image_data.append(
                {
                    "filename": image.filename,
                    "content_type": image.content_type,
                    "content": base64.b64encode(content).decode("utf-8"),
                }
            )
    upload_inventory_images_task.delay(
        inventory_id=id, images=image_data, image_ids=image_urls
    )

    inventory_query.update(updated_inventory.model_dump(), synchronize_session=False)
    db.commit()
    db.refresh(n_inventory)
    logger.info(
        f"{payload.get('username')} updated inventory: {n_inventory.inventory_name}"
    )
    return n_inventory


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_inventory(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_if_user_is_permitted(payload=payload, model=model, action="delete")

    inventory = db.query(models.Inventory).filter_by(id=id, is_active=True).first()
    if not inventory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Inventory - Inventory does not exist",
        )
    models.RequisitionItem.check_if_inventory_in_use(inventory_id=id, db=db)
    models.PurchaseRequestItem.check_if_inventory_in_use(inventory_id=id, db=db)
    inventory.is_active = False
    images = models.Inventory_Image.get_images(inventory_id=id, db=db)
    if images:
        models.Inventory_Image.delete_images(inventory_id=id, db=db)
        delete_cloud_images_task.delay(images)
    db.commit()
    logger.info(
        f"{payload.get('username')} deleted inventory: {inventory.inventory_name}"
    )
    return {"detail": "Inventory deleted successfully"}
