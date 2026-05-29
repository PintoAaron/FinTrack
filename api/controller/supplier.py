from typing import List

from fastapi import APIRouter, Depends, status

from model import models
from schemas.asset_category import DeleteResponse
from schemas.supplier import SupplierIn, SupplierOut
from services.auth import IsAuthenticated, get_token_payload
from services.cache import Cache
from utils.checker import check_user_global_settings
from utils.log import Log

logger = Log(__name__)

redis_cache = Cache()


router = APIRouter(prefix="/suppliers", tags=["SUPPLIER"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[SupplierOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_suppliers():
    suppliers = models.Supplier.get_all_suppliers()
    suppliers = [SupplierOut(**supplier.__dict__) for supplier in suppliers]
    return suppliers


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=SupplierOut,
    dependencies=[Depends(IsAuthenticated())],
)
def add_supplier(supplier_item: SupplierIn, payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    models.Supplier.validate_supplier(supplier_data=supplier_item)
    new_supplier = models.Supplier.create_supplier(supplier_data=supplier_item)
    logger.info(
        f"{payload.get('username')} created a new supplier: {new_supplier.company_name}"
    )
    return new_supplier


@router.get(
    "/{id}", response_model=SupplierOut, dependencies=[Depends(IsAuthenticated())]
)
def get_supplier(id: int):
    models.Supplier.validate_id(supplier_id=id)
    supplier = models.Supplier.get_supplier_by_id(supplier_id=id)
    supplier = SupplierOut(**supplier.__dict__)
    return supplier


@router.put(
    "/{id}", response_model=SupplierOut, dependencies=[Depends(IsAuthenticated())]
)
def update_supplier(
    id: int, supplier_item: SupplierIn, payload: dict = Depends(get_token_payload)
):
    check_user_global_settings(payload=payload)
    models.Supplier.validate_id(supplier_id=id)
    supplier = models.Supplier.update_supplier(
        supplier_id=id, supplier_data=supplier_item
    )
    logger.info(
        f"{payload.get('username')} updated supplier: {supplier.company_name}"
    )
    return supplier


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_supplier(id: int, payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    models.Supplier.validate_id(supplier_id=id)
    models.Asset.check_if_supplier_in_use(supplier_id=id)
    models.Inventory.check_if_supplier_in_use(supplier_id=id)
    supplier = models.Supplier.delete_supplier(supplier_id=id)
    logger.info(
        f"{payload.get('username')} deleted supplier with id: {supplier.company_name}"
    )
    return {"detail": "Supplier deleted successfully"}
