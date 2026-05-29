from utils.log import Log
from utils.checker import (check_if_user_is_permitted,
                           check_user_approval_or_release_permission,
                           check_user_is_permitted_to_approve_or_release)
from services.auth import IsAuthenticated, get_token_payload
from schemas.returns import CreateReturn, ReturnIn, ReturnOut, UpdateReturn
from schemas.asset_category import DeleteResponse
from model import models
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from cron.task import update_on_return_task
from database.connection import get_db

logger = Log(__name__)


router = APIRouter(prefix="/returns", tags=["RETURNS"])


model = "requisition"


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[ReturnOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_returns(
    db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    if check_user_is_permitted_to_approve_or_release(payload=payload):
        returns = (
            db.query(models.Return)
            .filter_by(is_active=True)
            .order_by(models.Return.created_at.desc())
            .all()
        )
    else:
        returns = (
            db.query(models.Return)
            .filter_by(is_active=True, user_id=payload.get("id"))
            .order_by(models.Return.created_at.desc())
            .all()
        )
    return returns


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=ReturnOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_return(
    ReturnData: ReturnIn,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="write")

    ReturnData = CreateReturn(**ReturnData.dict(), user_id=payload.get("id"))

    models.Return.validate_return(return_data=ReturnData, db=db)
    models.ReturnItem.validate_return_item(items=ReturnData.items, db=db)
    new_return = models.Return.create_return(return_data=ReturnData, db=db)
    models.ReturnItem.create_return_item(
        items=ReturnData.items, return_id=new_return.id, db=db
    )
    db.commit()
    db.refresh(new_return)

    return new_return


@router.get(
    "/{id}", response_model=ReturnOut, dependencies=[Depends(IsAuthenticated())]
)
def get_return(id: int, db: Session = Depends(get_db)):
    returm_item = (
        db.query(models.Return)
        .filter(models.Return.id == id, models.Return.is_active == True)
        .first()
    )
    if not returm_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Return - Return does not exist",
        )

    return returm_item


@router.put(
    "/{id}",
    response_model=ReturnOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_return(
    id: int,
    update_data: UpdateReturn,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="update")

    try:
        with db.begin():
            returns_object = models.Return.get_return_by_id(id, db)

            returns_items = db.query(
                models.ReturnItem).filter_by(return_id=id).all()

            if returns_object.status == "New":
                if not update_data.items:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Error- No items selected for return",
                    )

                update_inventory_ids = {
                    item.inventory_id for item in update_data.items}

                returns_items_dict = {
                    item.inventory_id: item for item in returns_items}

                for update_item in update_data.items:
                    models.Inventory.get_inventory_by_id(
                        update_item.inventory_id, db)
                    models.Asset.validate_id_db(id=update_item.asset_id, db=db)

                    models.ReturnItem.validate_quantity(update_item.quantity)

                    if update_item.inventory_id in returns_items_dict:
                        item = returns_items_dict[update_item.inventory_id]
                        item.asset_id = update_item.asset_id
                        item.technical_specification = (
                            update_item.technical_specification
                        )
                        item.quantity = update_item.quantity
                    else:
                        # Add new item
                        models.ReturnItem.create_return_item(
                            items=[update_item], return_id=id, db=db
                        )

                # Remove items that are not in the update_data
                for item in returns_items:
                    if item.inventory_id not in update_inventory_ids:
                        db.delete(item)

                data = update_data.dict()
                data.pop("items")
                data.pop("status")
                for key, value in data.items():
                    setattr(returns_object, key, value)

            db.flush()

        if returns_object.status in ["New"]:
            if update_data.status == "New":
                returns_object.status = update_data.status
                db.flush()
            elif check_user_approval_or_release_permission(payload=payload):
                if update_data.status == "Approved":
                    returns_object.status = update_data.status
                    db.flush()
                    update_on_return_task.delay(id)
                else:
                    raise HTTPException(
                        status_code=status.HTTP_406_NOT_ACCEPTABLE,
                        detail="Processed Failed - Cannot process return",
                    )
            db.refresh(returns_object)
            logger.info(
                f"{payload.get('username')} updated return: {returns_object.displayname}"
            )
            return returns_object
    except SQLAlchemyError as e:
        logger.error(e)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Error - Return update failed"
        )


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_return(
    id: int,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="delete")

    try:
        returns_object = models.Return.get_return_by_id(return_id=id, db=db)
        returns_object.is_active = False
        db.commit()
        logger.info(
            f"{payload.get('username')} deleted return: {returns_object.displayname}"
        )
        return {"detail": "Return deleted successfully"}
    except SQLAlchemyError as e:
        logger.error(e)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Error - Returns deletion failed"
        )
