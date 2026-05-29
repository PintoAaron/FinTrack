from utils.log import Log
from utils.checker import check_user_global_settings
from services.cache import Cache
from services.auth import IsAuthenticated, get_token_payload
from schemas.storage import StorageIn, StorageOut
from schemas.asset_category import DeleteResponse
from model import models
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from database.connection import get_db

logger = Log(__name__)

redis_cache = Cache()


router = APIRouter(prefix="/storages", tags=["STORAGE"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[StorageOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_storages(db: Session = Depends(get_db)):
    result = (
        db.query(
            models.Storage,
            func.count(case((models.Inventory.is_active == True, 1))).label(
                "inventory_count"
            ),
        )
        .join(
            models.Inventory,
            models.Inventory.location_id == models.Storage.id,
            isouter=True,
        )
        .filter(models.Storage.is_active == True)
        .group_by(models.Storage.id)
        .order_by(models.Storage.date_created.desc())
        .all()
    )

    storages = [
        StorageOut(**storage.__dict__, inventory_count=inventory_count)
        for storage, inventory_count in result
    ]
    return storages


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=StorageOut,
    dependencies=[Depends(IsAuthenticated())],
)
def add_storage(storage_data: StorageIn, payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    models.Storage.validate_storage_name(storage_data=storage_data)
    new_storage = models.Storage.create_storage(storage_data=storage_data)
    logger.info(
        f"{payload.get('username')} created a new storage: {new_storage.name}"
    )
    return new_storage


@router.get(
    "/{id}", response_model=StorageOut, dependencies=[Depends(IsAuthenticated())]
)
def get_storage(id: int, db: Session = Depends(get_db)):
    result = (
        db.query(
            models.Storage,
            func.count(case((models.Inventory.is_active == True, 1))).label(
                "inventory_count"
            ),
        )
        .join(
            models.Inventory,
            models.Inventory.location_id == models.Storage.id,
            isouter=True,
        )
        .filter(models.Storage.id == id, models.Storage.is_active == True)
        .group_by(models.Storage.id)
        .first()
    )
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Storage Site - Storage Site does not exist",
        )
    storage, inventory_count = result
    storage = StorageOut(**storage.__dict__, inventory_count=inventory_count)
    return storage


@router.put(
    "/{id}", response_model=StorageOut, dependencies=[Depends(IsAuthenticated())]
)
def update_storage(
    id: int, storage_data: StorageIn, payload: dict = Depends(get_token_payload)
):
    check_user_global_settings(payload=payload)
    models.Storage.validate_storage_id(storage_id=id)
    storage = models.Storage.update_storage(storage_id=id, storage_data=storage_data)
    logger.info(f"{payload.get('username')} updated storage: {storage.name}")
    return storage


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_storage(id: int, payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    models.Storage.validate_storage_id(storage_id=id)
    models.Inventory.check_if_storage_in_use(storage_id=id)
    models.Requisition.check_if_storage_in_use(storage_id=id)
    storage = models.Storage.delete_storage(storage_id=id)
    logger.info(f"{payload.get('username')} deleted storage: {storage.name}")
    return {"detail": "Storage deleted successfully"}
