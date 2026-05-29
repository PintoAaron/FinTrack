from utils.log import Log
from utils.checker import check_user_global_settings
from services.auth import IsAuthenticated, get_token_payload
from schemas.asset_category import DeleteResponse
from schemas.accounting import AccountReceivableOut, UpdateAccountReceivable, AccountReceivableIn
from model.models import AccountReceivable, AccountReceivableItem, Client
from typing import List, Optional

from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.orm import Session

from database.connection import get_db

logger = Log(__name__)


router = APIRouter(prefix="/account-receivables",
                   tags=["ACCOUNT - RECEIVABLES"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[AccountReceivableOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_receivables(
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
    filterby: Optional[str] = Query(None, alias="filterby"),
):
    check_user_global_settings(payload=payload)
    query = db.query(AccountReceivable).filter_by(is_active=True)

    if filterby:
        query = query.filter_by(status=filterby)

    return query.order_by(AccountReceivable.created_at.desc()).all()


@router.get(
    "/{id}",
    response_model=AccountReceivableOut,
    dependencies=[Depends(IsAuthenticated())]
)
def get_receivable(
    id: int,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db)
):
    check_user_global_settings(payload=payload)
    AccountReceivable.validate_id(account_receivable_id=id, db=db)
    return AccountReceivable.get_account_receivable_by_id(account_receivable_id=id, db=db)


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=AccountReceivableOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_receivable(
    account_receivable_data: AccountReceivableIn,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db)
):
    check_user_global_settings(payload=payload)
    with db.begin():
        Client.validate_id(client_id=account_receivable_data.client_id, db=db)
        account_receivable = AccountReceivable.create_account_receivable(
            account_receivable_data=account_receivable_data,
            db=db
        )
        AccountReceivableItem.create_receivable_items(
            account_receivable_id=account_receivable.id,
            items=account_receivable_data.items,
            db=db
        )
    logger.info(
        f"{payload.get('username')} created {account_receivable.displayname} Invoice"
    )
    return account_receivable


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=AccountReceivableOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_receivable(
    id: int,
    update_data: UpdateAccountReceivable,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db),
):
    check_user_global_settings(payload=payload)
    AccountReceivable.validate_id(account_receivable_id=id, db=db)
    AccountReceivable.validate_amount_paid(update_data.amount_paid)
    account_receivable = AccountReceivable.update_account_receivable(
        account_receivable_id=id, update_data=update_data,
        db=db
    )
    logger.info(
        f"{payload.get('username')} updated {account_receivable.displayname} Invoice"
    )
    return account_receivable


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_receivable(
    id: int,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db)
):
    check_user_global_settings(payload=payload)
    AccountReceivable.validate_id(account_receivable_id=id, db=db)
    receivable = AccountReceivable.delete_account_receivable(
        account_receivable_id=id, db=db)
    logger.info(
        f"{payload.get('username')} deleted {receivable.displayname} Invoice"
    )
    return {"detail": "Invoice deleted successfully"}
