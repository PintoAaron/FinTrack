from utils.log import Log
from utils.checker import check_if_user_is_permitted
from services.auth import IsAuthenticated, get_token_payload
from schemas.quotation import (CreateQuotation, QuotationIn, QuotationOut,
                               SuccessResponse)
from schemas.purchase_order import CreatePurchaseOrder, PurchaseOrderIn
from model import models
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from cron.task import process_purchase_order_request, process_quotation_request
from database.connection import get_db


logger = Log(__name__)

router = APIRouter(prefix="/quotations", tags=["QUOTATIONS"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=list[QuotationOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_quotations(
    db: Session = Depends(get_db),
    filterby: Optional[str] = Query(None, alias="filterby"),
):
    query = db.query(models.PurchaseRequestQuotation)

    if filterby:
        query = query.filter_by(status=filterby.lower())

    return query.order_by(models.PurchaseRequestQuotation.created_at.desc()).all()


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def create_quotation(
    quotation_data: QuotationIn,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(
        payload=payload, model="purchasing", action="write")
    try:
        quotation_data = CreateQuotation(**quotation_data.dict())
        models.PurchaseRequestQuotation.validate_quotation(
            quotation=quotation_data)
        models.PurchaseRequestQuotationItem.validate_quotation_item(
            items=quotation_data.items
        )
        quotation = models.PurchaseRequestQuotation.create_quoatation(
            quotation=quotation_data, db=db
        )
        models.PurchaseRequestQuotationItem.create_quotation_item(
            items=quotation_data.items, quotation_id=quotation.id, db=db
        )
        process_quotation_request.delay(quotation.id, quotation_data.to_dict())
        db.commit()
        logger.info(
            f"{payload.get('username')} created a quotation - {quotation.displayname}"
        )
        return {"detail": "Quotation Created Successfully"}
    except SQLAlchemyError as e:
        logger.error(e)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Error Creating Quotation"
        )


@router.get(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=QuotationOut,
    dependencies=[Depends(IsAuthenticated())],
)
def get_quotation(id: int, db: Session = Depends(get_db)):
    models.PurchaseRequestQuotation.validate_quotation_id(quotation_id=id)
    return (
        db.query(models.PurchaseRequestQuotation)
        .filter(models.PurchaseRequestQuotation.id == id)
        .first()
    )


@router.put(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=SuccessResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def update_quotation(
    id: int,
    quotation_data: PurchaseOrderIn,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model="purchasing", action="write")
    try:
        with db.begin():
            if not db.query(models.PurchaseRequestQuotation).filter_by(id=id).first():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Quotation - Quotation does not exist",
                )

            if (
                not db.query(models.PurchaseRequest)
                .filter_by(id=quotation_data.purchase_request_id)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Purchase Request - Purchase Request does not exist",
                )

            if (
                not db.query(models.Supplier)
                .filter_by(id=quotation_data.supplier_id)
                .first()
            ):
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Unknown Supplier - Supplier does not exist",
                )

            if quotation_data.supplier_id == 1:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Error - Invalid Supplier",
                )

            models.PurchaseOrder.validate_purchase_order(
                purchase_order=quotation_data)
            models.PurchaseOrderItem.validate_purchase_order_item(
                items=quotation_data.items
            )
            purchase_order_data = CreatePurchaseOrder(
                **quotation_data.dict(), quotation_id=id
            )
            purchase_order = models.PurchaseOrder.create_purchase_order(
                purchase_order=purchase_order_data, db=db
            )
            models.PurchaseOrderItem.create_purchase_order_item(
                items=purchase_order_data.items,
                purchase_order_id=purchase_order.id,
                db=db,
            )
            db.refresh(purchase_order)

            process_purchase_order_request.delay(id, purchase_order_data.to_dict())

            logger.info(
                f"{payload.get('username')} created a purchase order - {purchase_order.displayname}"
            )
            return {"detail": "Purchase Order Created Successfully"}
    except SQLAlchemyError as e:
        logger.error(e)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Error Occured while Creating Purchase Order",
        )
