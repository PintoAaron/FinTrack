from utils.log import Log
from utils.checker import check_user_approval_or_release_permission
from services.auth import IsAuthenticated, get_token_payload
from schemas.purchase_order import (PurchaseOrderOut, SuccessResponse,
                                    UpdatePurchaseOrder)
from model import models
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from cron.task import check_and_close_purchase_order_task
from database.connection import get_db


logger = Log(__name__)

router = APIRouter(prefix="/orders", tags=["PURCHASE ORDER"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=list[PurchaseOrderOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_purchase_orders(
    db: Session = Depends(get_db),
    filterby: Optional[str] = Query(None, alias="filterby"),
):
    query = db.query(models.PurchaseOrder)

    if filterby:
        query = query.filter_by(status=filterby.lower())

    return query.order_by(models.PurchaseOrder.created_at.desc()).all()


@router.get(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=PurchaseOrderOut,
    dependencies=[Depends(IsAuthenticated())],
)
def get_purchase_order(id: int, db: Session = Depends(get_db)):
    models.PurchaseOrder.validate_purchase_order_id(purchase_order_id=id, db=db)
    return db.query(models.PurchaseOrder).get(id)


@router.put(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=SuccessResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def update_purchase_order(
    id: int,
    purchase_order: UpdatePurchaseOrder,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db),
):
    check_user_approval_or_release_permission(payload=payload)
    with db.begin():
        models.PurchaseOrder.validate_purchase_order_id(purchase_order_id=id, db=db)
        order = db.query(models.PurchaseOrder).filter_by(id=id).first()
        order_item = models.PurchaseOrderItem.get_purchase_order_item(
            purchase_order_item_id=purchase_order.id, db=db
        )

        if (
            order_item.quantity_received + purchase_order.quantity_received
            > order_item.quantity
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Error - Invalid quantity received",
            )
        order_item.quantity_received += purchase_order.quantity_received
        inventory = (
            db.query(models.Inventory)
            .filter(models.Inventory.id == order_item.inventory_id)
            .first()
        )
        inventory.quantity += purchase_order.quantity_received

        if order_item.quantity_received == order_item.quantity:
            order_item.status = "received"

        check_and_close_purchase_order_task.delay(order_item.purchase_order_id)

    logger.info(f"{payload.get('username')} updated purchase order - {order.displayname}")

    return {"detail": "Record Updated Successfully"}
