from database.connection import get_db
from utils.log import Log
from utils.checker import (check_if_user_is_permitted,
                           check_user_is_permitted_to_approve_or_release)
from services.auth import IsAuthenticated, get_token_payload
from schemas.requisition import (ConsumptionSheetIn, CreateRequest, RequestIn,
                                 RequestOut, UpdateConsumptionSheet,
                                 UpdateRequest)
from schemas.asset_category import DeleteResponse
from model import models
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from cron.task import (check_consumption_data_for_return_items_task,
                       create_purchase_request_task,
                       create_requisition_returns_task)

logger = Log(__name__)


router = APIRouter(prefix="/requisitions", tags=["REQUISITIONS"])


model = "requisition"


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[RequestOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_requests(
    db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_if_user_is_permitted(payload=payload, model=model, action="read")

    if check_user_is_permitted_to_approve_or_release(payload=payload):
        requests = (
            db.query(models.Requisition)
            .filter_by(is_active=True)
            .order_by(models.Requisition.created_at.desc())
            .all()
        )
    else:
        requests = (
            db.query(models.Requisition)
            .filter_by(is_active=True, user_id=payload.get("id"))
            .order_by(models.Requisition.created_at.desc())
            .all()
        )
    return requests


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=RequestOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_request(
    RequestData: RequestIn,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="write")

    RequestData = CreateRequest(
        **RequestData.dict(), user_id=payload.get("id"))

    models.Requisition.validate_requisition(request=RequestData, db=db)
    new_request = models.Requisition.create_requisition(
        request=RequestData, db=db)
    models.RequisitionItem.create_requisition_item(
        items=RequestData.items, requisition_id=new_request.id, db=db
    )
    db.commit()
    db.refresh(new_request)

    logger.info(
        f"{payload.get('username')} created new requisition: {new_request.displayname}"
    )
    return new_request


@router.get(
    "/{id}", response_model=RequestOut, dependencies=[Depends(IsAuthenticated())]
)
def get_request(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    if check_user_is_permitted_to_approve_or_release(payload=payload):
        request = (
            db.query(models.Requisition)
            .filter(models.Requisition.id == id, models.Requisition.is_active == True)
            .first()
        )
    else:
        request = (
            db.query(models.Requisition)
            .filter(
                models.Requisition.id == id,
                models.Requisition.user_id == payload.get("id"),
                models.Requisition.is_active == True,
            )
            .first()
        )
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Requisition - Request does not exist",
        )
    return request


@router.get(
    "/status/{status}",
    status_code=status.HTTP_200_OK,
    response_model=List[RequestOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_requests_by_status(
    status: str,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="read")

    requests = (
        db.query(models.Requisition)
        .filter(
            models.Requisition.status == status, models.Requisition.is_active == True
        )
        .order_by(models.Requisition.created_at.desc())
        .all()
    )
    return requests


@router.post(
    "/{id}/consumption",
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(IsAuthenticated())],
)
def create_consumption_sheet(
    id: int,
    consumption_data: ConsumptionSheetIn,
    db: Session = Depends(get_db),
):
    try:
        with db.begin():
            models.Requisition.validate_id(id=id, db=db)
            models.ConsumptionSheetItem.validate_consumption_sheet_items(
                items=consumption_data.items
            )
            consumption_sheet = models.ConsumptionSheet.create_consumption_sheet(
                requisition_id=id, db=db
            )
            models.ConsumptionSheetItem.create_consumption_sheet_item(
                items=consumption_data.items,
                consumption_sheet_id=consumption_sheet.id,
                db=db,
            )
        check_consumption_data_for_return_items_task.delay(requisition_id=id)

        return {"detail": "Consumption sheet added successfully"}
    except SQLAlchemyError as e:
        logger.error(f"Consumption sheet creation failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error - Consumption sheet failed. Contact administrator",
        )


@router.put(
    "/{id}/consumption/{consumption_id}",
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(IsAuthenticated())],
)
def update_consumption_sheet(
    id: int,
    consumption_id: int,
    consumption_data: UpdateConsumptionSheet,
    db: Session = Depends(get_db),
):
    try:
        with db.begin():
            models.Requisition.validate_id(id=id, db=db)
            models.ConsumptionSheet.validate_id(
                consumption_id=consumption_id, db=db)
            models.ConsumptionSheetItem.validate_consumption_sheet_items(
                items=consumption_data.items
            )
            models.ConsumptionSheetItem.update_consumption_sheet_item(
                items=consumption_data.items, consumption_sheet_id=consumption_id, db=db
            )
            return {"detail": "Success - Consumption sheet updated successfully"}
    except SQLAlchemyError as e:
        logger.error(f"Consumption sheet update failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error - Consumption sheet failed. Contact administrator",
        )


@router.delete(
    "/{id}/consumption/{consumption_id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_consumption_sheet(
    id: int, consumption_id: int, db: Session = Depends(get_db)
):
    try:
        with db.begin():
            models.Requisition.validate_id(id=id, db=db)
            models.ConsumptionSheet.validate_id(
                consumption_id=consumption_id, db=db)
            models.ConsumptionSheet.delete_consumption(
                consumption_id=consumption_id, db=db
            )
            db.commit()
            return {"detail": "Success - Consumption sheet deleted successfully"}
    except SQLAlchemyError as e:
        logger.error(f"Consumption sheet delete failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error - Delete failed. Contact administrator",
        )


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=RequestOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_request(
    id: int,
    update_data: UpdateRequest,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="update")

    try:
        with db.begin():
            request = models.Requisition.get_request_by_id(
                request_id=id, db=db)

            request_items = (
                db.query(models.RequisitionItem).filter_by(
                    requisition_id=id).all()
            )

            if request.status == "New":
                if not update_data.items:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Error - No selected items for request",
                    )

                update_inventory_ids = {
                    item.inventory_id for item in update_data.items}

                request_items_dict = {
                    item.inventory_id: item for item in request_items}

                for update_item in update_data.items:
                    inventory = models.Inventory.get_inventory_by_id(
                        update_item.inventory_id, db
                    )
                    models.Asset.validate_id_db(id=update_item.asset_id, db=db)

                    if update_item.quantity <= 0:
                        raise HTTPException(
                            status_code=status.HTTP_406_NOT_ACCEPTABLE,
                            detail="Error - Quantity must be greater than 0",
                        )

                    if update_item.inventory_id in request_items_dict:
                        item = request_items_dict[update_item.inventory_id]
                        item.asset_id = update_item.asset_id
                        item.technical_specification = (
                            update_item.technical_specification
                        )
                        item.quantity = update_item.quantity
                    else:
                        # Add new item
                        models.RequisitionItem.create_requisition_item(
                            items=[update_item], requisition_id=id, db=db
                        )

                # Remove items that are not in the update_data
                for item in request_items:
                    if item.inventory_id not in update_inventory_ids:
                        db.delete(item)

                data = update_data.dict()
                data.pop("items")
                data.pop("status")
                for key, value in data.items():
                    setattr(request, key, value)

                db.flush()

            if request.status in ["New", "Pending"]:
                if update_data.status == "New":
                    request.status = update_data.status
                    db.flush()
                elif check_user_is_permitted_to_approve_or_release(payload=payload):
                    if update_data.status == "Approved":
                        request.status = update_data.status
                        db.flush()

                        purchase_request_items = (
                            models.RequisitionItem.validate_requisition_item(
                                items=update_data.items, db=db
                            )
                        )
                        if purchase_request_items:
                            create_purchase_request_task.delay(
                                user_id=payload.get("id"), items=purchase_request_items
                            )
                    elif update_data.status in ["Rejected", "Pending"]:
                        request.status = update_data.status
                        db.flush()
                    else:
                        raise HTTPException(
                            status_code=status.HTTP_406_NOT_ACCEPTABLE,
                            detail="Processed Failed - Request can only be approved or rejected",
                        )
                else:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Denied - You don't have the necessary permissions to perform this action",
                    )
            elif request.status == "Approved":
                if check_user_is_permitted_to_approve_or_release(payload=payload):
                    if update_data.status == "Released":
                        # check for low-stock
                        for item in request_items:
                            inventory = models.Inventory.get_inventory_by_id(
                                item.inventory_id, db
                            )
                            if item.quantity > inventory.quantity:
                                raise HTTPException(
                                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                                    detail=f"Error - Insufficient stock for {inventory.inventory_name}",
                                )

                        for item in request_items:
                            inventory = models.Inventory.get_inventory_by_id(
                                item.inventory_id, db
                            )
                            inventory.quantity -= item.quantity
                        request.status = update_data.status
                        db.flush()
                    elif update_data.status == "Rejected":
                        request.status = update_data.status
                        db.flush()
                    else:
                        raise HTTPException(
                            status_code=status.HTTP_406_NOT_ACCEPTABLE,
                            detail="Processed Failed - Request can only be released or rejected",
                        )
                else:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Denied - You don't have the necessary permissions to perform this action",
                    )
            elif request.status == "Released":
                if payload.get("id") == request.user_id:
                    if update_data.status == "Completed":
                        models.ConsumptionSheet.check_if_requisition_has_consumption_sheet(
                            requisition_id=id, db=db
                        )
                        request.status = update_data.status

                        # cron job to check if there are returns to be made
                        create_requisition_returns_task.delay(requisition_id=id)
                        db.flush()
                    else:
                        raise HTTPException(
                            status_code=status.HTTP_406_NOT_ACCEPTABLE,
                            detail="Process Failed - Request can only be completed",
                        )
                else:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Process Failed - Owner of request has to complete the request",
                    )
            elif request.status == "Completed":
                if check_user_is_permitted_to_approve_or_release(payload=payload):
                    if update_data.status == "Closed":
                        request.status = update_data.status
                        db.flush()
                    else:
                        raise HTTPException(
                            status_code=status.HTTP_406_NOT_ACCEPTABLE,
                            detail="Processed Failed - Request can only be closed",
                        )
                else:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Denied - You don't have the necessary permissions to perform this action",
                    )
            elif request.status == "Closed":
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Request has been closed",
                )
            elif request.status == "Rejected":
                if check_user_is_permitted_to_approve_or_release(payload=payload):
                    if update_data.status == "Closed":
                        request.status = update_data.status
                        db.flush()
                    else:
                        raise HTTPException(
                            status_code=status.HTTP_406_NOT_ACCEPTABLE,
                            detail="Processed Failed - Request can only be closed",
                        )
                else:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Denied - You don't have the necessary permissions to perform this action",
                    )
            else:
                raise HTTPException(
                    status_code=status.HTTP_406_NOT_ACCEPTABLE,
                    detail="Error - Invalid status",
                )
            db.refresh(request)
            logger.info(f"{payload.get('username')} updated requisition: {request.displayname}"
            )
            return request

    except SQLAlchemyError as e:
        logger.error(f"Request update failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error - Request failed",
        )


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_request(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_if_user_is_permitted(payload=payload, model=model, action="delete")

    request = db.query(models.Requisition).filter_by(id=id, is_active=True).first()

    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Request - Request does not exist",
        )

    if request.status in ["Approved", "Released", "Completed", "Closed"]:
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Error - Request has been processed and cannot be deleted",
        )

    request.is_active = False
    db.commit()
    logger.info(f"{payload.get('username')} deleted requisition: {request.displayname}")
    return {"detail": "Request deleted successfully"}
