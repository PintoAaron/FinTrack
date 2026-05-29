from utils.log import Log
from utils.checker import (check_if_user_is_permitted,
                           check_user_is_permitted_to_approve_or_release)
from services.auth import IsAuthenticated, get_token_payload
from schemas.purchase_request import (CreatePurchaseRequest, PurchaseRequestIn,
                                      PurchaseRequestOut,
                                      UpdatePurchaseRequest)
from schemas.asset_category import DeleteResponse
from model import models
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, joinedload

from database.connection import get_db

logger = Log(__name__)


router = APIRouter(prefix="/purchase", tags=["PURCHASE REQUEST"])

model = "purchasing"


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[PurchaseRequestOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_all_purchase_requests(
    db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_if_user_is_permitted(payload=payload, model=model, action="read")

    if check_user_is_permitted_to_approve_or_release(payload=payload):
        purchase_requests = (
            db.query(models.PurchaseRequest)
            .filter_by(is_active=True)
            .order_by(models.PurchaseRequest.created_at.desc())
            .all()
        )
    else:
        purchase_requests = (
            db.query(models.PurchaseRequest)
            .filter_by(is_active=True, user_id=payload.get("id"))
            .order_by(models.PurchaseRequest.created_at.desc())
            .all()
        )
    return purchase_requests


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=PurchaseRequestOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_request(
    PurchaseRequestData: PurchaseRequestIn,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    if not check_user_is_permitted_to_approve_or_release(payload=payload):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Denied - You don't have permission to perform this action",
        )

    PurchaseRequestData = CreatePurchaseRequest(
        **PurchaseRequestData.dict(), user_id=payload.get("id")
    )

    models.PurchaseRequestItem.validate_purchase_request_item(
        items=PurchaseRequestData.items, db=db
    )
    new_purchase_request = models.PurchaseRequest.create_purchase_request(
        purchase=PurchaseRequestData, db=db
    )
    models.PurchaseRequestItem.create_purchase_request_item(
        items=PurchaseRequestData.items,
        purchase_request_id=new_purchase_request.id,
        db=db,
    )
    db.commit()
    db.refresh(new_purchase_request)
    logger.info(
        f"{payload.get('username')} created new purchase request: {new_purchase_request.displayname}"
    )
    return new_purchase_request


@router.get(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=PurchaseRequestOut,
    dependencies=[Depends(IsAuthenticated())],
)
def get_purchase_request(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    if check_user_is_permitted_to_approve_or_release(payload=payload):
        purchase_request = (
            db.query(models.PurchaseRequest)
            .filter_by(id=id, is_active=True)
            .options(joinedload(models.PurchaseRequest.items))
            .first()
        )
    else:
        purchase_request = (
            db.query(models.PurchaseRequest)
            .filter_by(id=id, user_id=payload.get("id"), is_active=True)
            .options(joinedload(models.PurchaseRequest.items))
            .first()
        )
    if not purchase_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Purchase Request - Not found",
        )

    return purchase_request


@router.put(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=PurchaseRequestOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_purchase_request(
    id: int,
    purchase_request_data: UpdatePurchaseRequest,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    if not check_user_is_permitted_to_approve_or_release(payload=payload):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Denied - You don't have permission to perform this action",
        )

    try:
        with db.begin():
            purchase_request = models.PurchaseRequest.get_purchase_request_by_id(
                purchase_id=id, db=db
            )

            purchase_request_items = (
                db.query(models.PurchaseRequestItem)
                .filter_by(purchase_request_id=id)
                .all()
            )

            if purchase_request.status != "New":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Update Failed - Purchase request is already processed",
                )

            if not purchase_request_data.items:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - No items provided",
                )

            update_inventory_ids = {
                item.inventory_id for item in purchase_request_data.items
            }

            purchase_request_items_dict = {
                item.inventory_id: item for item in purchase_request_items
            }

            for item in purchase_request_data.items:
                models.Inventory.get_inventory_by_id(item.inventory_id, db)

                models.Asset.validate_id_db(id=item.asset_id, db=db)

                if item.quantity <= 0:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Error - Quantity must be greater than 0",
                    )

                if item.inventory_id in purchase_request_items_dict:
                    purchase_item = purchase_request_items_dict[item.inventory_id]
                    purchase_item.quantity = item.quantity
                    purchase_item.asset_id = item.asset_id
                    purchase_item.technical_specification = item.technical_specification
                else:
                    models.PurchaseRequestItem.create_purchase_request_item(
                        items=[item],
                        purchase_request_id=id,
                        db=db,
                    )

            for item in purchase_request_items:
                if item.inventory_id not in update_inventory_ids:
                    db.delete(item)

            data = purchase_request_data.dict()
            data.pop("items")
            for key, value in data.items():
                setattr(purchase_request, key, value)

            db.flush()
            db.refresh(purchase_request)
            logger.info(
                f"{payload.get('username')} updated purchase request: {purchase_request.displayname}"
            )
            return purchase_request
    except SQLAlchemyError as e:
        logger.error(f"Purchase request update failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error - Purchase request update failed",
        )


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_purchase_request(id: int, payload: dict = Depends(get_token_payload)):
    if not check_user_is_permitted_to_approve_or_release(payload=payload):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Denied - You don't have permission to perform this action",
        )

    models.PurchaseRequest.validate_id(purchase_id=id)
    models.PurchaseRequest.delete_purchase_request(purchase_id=id)
    order = models.PurchaseRequest.get_purchase_request(purchase_id=id)
    logger.info(
        f"{payload.get('username')} deleted purchase request with id: {order.displayname}"
    )
    return {"detail": "Purchase request deleted successfully"}
