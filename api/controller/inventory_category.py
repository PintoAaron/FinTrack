from utils.log import Log
from utils.checker import check_user_global_settings
from services.cache import Cache
from services.auth import IsAuthenticated, get_token_payload
from schemas.inventory_category import InventoryCatIn, InventoryCatOut
from schemas.asset_category import DeleteResponse
from model import models
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from database.connection import get_db

logger = Log(__name__)

redis_cache = Cache()


router = APIRouter(prefix="/inventory_category", tags=["INVENTORY CATEGORY"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[InventoryCatOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_all_inventory_category(db: Session = Depends(get_db)):
    result = (
        db.query(
            models.Inventory_Category,
            func.count(case((models.Inventory.is_active == True, 1))).label(
                "inventory_count"
            ),
        )
        .join(
            models.Inventory,
            models.Inventory.inventory_cat_id == models.Inventory_Category.id,
            isouter=True,
        )
        .filter(models.Inventory_Category.is_active == True)
        .group_by(models.Inventory_Category.id)
        .order_by(models.Inventory_Category.created_at.desc())
        .all()
    )

    category = [
        InventoryCatOut(**category.__dict__, inventory_count=inventory_count)
        for category, inventory_count in result
    ]

    return category


@router.get(
    "/{id}",
    response_model=InventoryCatOut,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(IsAuthenticated())],
)
def get_inventory_category(id: int, db: Session = Depends(get_db)):
    result = (
        db.query(
            models.Inventory_Category,
            func.count(case((models.Inventory.is_active == True, 1))).label(
                "inventory_count"
            ),
        )
        .join(
            models.Inventory,
            models.Inventory.inventory_cat_id == models.Inventory_Category.id,
            isouter=True,
        )
        .filter(
            models.Inventory_Category.id == id,
            models.Inventory_Category.is_active == True,
        )
        .group_by(models.Inventory_Category.id)
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unkown Inventory Category  - Category does not exist",
        )

    inventory_category, inventory_count = result
    inventory_category = InventoryCatOut(
        **inventory_category.__dict__, inventory_count=inventory_count
    )

    return inventory_category


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=InventoryCatOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_inventory_category(
    inventory_cat: InventoryCatIn, payload: dict = Depends(get_token_payload)
):
    check_user_global_settings(payload=payload)
    is_inventory = models.Inventory_Category.validate_category(inventory_cat)
    if is_inventory:
        category = models.Inventory_Category.get_category_by_name(
            inventory_cat.inventory_category_name
        )
    else:
        category = models.Inventory_Category.create_category(inventory_cat)
    logger.info(
        f"{payload.get('username')} created inventory category: {category.inventory_category_name}"
    )
    return category


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=InventoryCatOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_inventory_category(
    id: int, updated_cat: InventoryCatIn, payload: dict = Depends(get_token_payload)
):
    check_user_global_settings(payload=payload)
    models.Inventory_Category.validate_id(category_id=id)
    models.Inventory_Category.check_existing_inventory_category_name(
        category_id=id, category_name=updated_cat.inventory_category_name
    )
    category, old_category_name = models.Inventory_Category.update_category(
        category_id=id, category_data=updated_cat
    )
    logger.info(
        f"{payload.get('username')} updated inventory category: {old_category_name} to {category.inventory_category_name}"
    )
    return category


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_inventory_category(id: int, payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    models.Inventory_Category.validate_id(category_id=id)
    models.Inventory.check_if_inventory_exists_in_category(category_id=id)
    category = models.Inventory_Category.delete_category(category_id=id)
    logger.info(
        f"{payload.get('username')} deleted inventory category: {category.inventory_category_name}"
    )
    return {"detail": "Category deleted successfully"}
