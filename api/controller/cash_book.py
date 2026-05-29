from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from database.connection import get_db
from model.models import CashBook
from schemas.cash_book import CashBookIn, CashBookOut
from schemas.asset_category import DeleteResponse
from services.auth import IsAuthenticated, get_token_payload
from utils.checker import check_user_global_settings
from utils.log import Log

logger = Log(__name__)


router = APIRouter(prefix="/cash-book", tags=["CASH BOOK"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[CashBookOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_cash_book(payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    tenant_id = payload.get("tenant").get("id")
    return CashBook.get_all_cash_book(tenant_id=tenant_id)


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=CashBookOut,
    dependencies=[Depends(IsAuthenticated())],
)
def add_cash_book(
    cash_book_item: CashBookIn,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db),
):
    check_user_global_settings(payload=payload)
    tenant_id = payload.get("tenant").get("id")

    CashBook.validate_cash_book(
        data=cash_book_item, tenant_id=tenant_id, db=db
    )
    cash_book = CashBook.create_cash_book(
        data=cash_book_item, tenant_id=tenant_id, db=db
    )
    logger.info(
        f"{payload.get('username')} @ {payload.get('tenant').get('name')} created a new cash book entry: {cash_book.displayname}"
    )
    return cash_book


@router.get(
    "/{id}",
    response_model=CashBookOut,
    dependencies=[Depends(IsAuthenticated())],
)
def get_cash_book_by_id(
    id: int,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_user_global_settings(payload=payload)
    tenant_id = payload.get("tenant").get("id")
    CashBook.validate_id(cash_book_id=id, tenant_id=tenant_id, db=db)
    return CashBook.get_cash_book_by_id(
        cash_book_id=id, tenant_id=tenant_id, db=db
    )


@router.put(
    "{id}",
    response_model=CashBookOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_cash_book(
    id: int,
    cash_book_item: CashBookIn,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db),
):
    check_user_global_settings(payload=payload)
    tenant_id = payload.get("tenant").get("id")
    
    CashBook.validate_id(cash_book_id=id, tenant_id=tenant_id, db=db)

    CashBook.validate_cash_book(
        data=cash_book_item, tenant_id=tenant_id, db=db
    )
    cash_book = CashBook.update_cash_book(
        id=id, data=cash_book_item, db=db
    )
    logger.info(
        f"{payload.get('username')} @ {payload.get('tenant').get('name')} updated cash book entry: {cash_book.displayname}"
    )
    return cash_book


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_cash_book(
    id: int,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db),
):
    check_user_global_settings(payload=payload)
    tenant_id = payload.get("tenant").get("id")
    CashBook.validate_id(cash_book_id=id, tenant_id=tenant_id, db=db)
    CashBook.delete_cash_book(cash_book_id=id, db=db)
    logger.info(
        f"{payload.get('username')} @ {payload.get('tenant').get('name')} deleted cash book entry: {id}"
    )
    return {"detail": "Cash book deleted successfully"}

