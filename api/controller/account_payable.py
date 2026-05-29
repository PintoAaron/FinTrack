from utils.log import Log
from utils.checker import check_user_global_settings
from services.auth import IsAuthenticated, get_token_payload
from schemas.asset_category import DeleteResponse
from schemas.accounting import AccountPayableOut, UpdateAccountPayable
from model.models import AccountPayable
from typing import List, Optional

from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.orm import Session

from database.connection import get_db

logger = Log(__name__)


router = APIRouter(prefix="/account-payables", tags=["ACCOUNT - PAYABLES"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[AccountPayableOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_payables(
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
    filterby: Optional[str] = Query(None, alias="filterby"),
):
    check_user_global_settings(payload=payload)
    query = db.query(AccountPayable)
    
    if filterby:
        query = query.filter_by(status=filterby)
    
    return query.filter_by(is_active=True).order_by(AccountPayable.created_at.desc()).all()
    

@router.get(
    "/{id}", 
    response_model=AccountPayableOut, 
    dependencies=[Depends(IsAuthenticated())]
    )
def get_payable(
    id: int, 
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db)
):
    check_user_global_settings(payload=payload)
    AccountPayable.validate_id(account_payable_id=id, db=db)
    return AccountPayable.get_account_payable_by_id(account_payable_id=id, db=db)


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=AccountPayableOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_payable(
    id: int,
    update_data: UpdateAccountPayable,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db),
):
    check_user_global_settings(payload=payload)
    AccountPayable.validate_id(account_payable_id=id, db=db)
    AccountPayable.validate_account_payable(update_data)
    account_payable = AccountPayable.update_account_payable(
        account_payable_id=id, update_data=update_data,
        db=db
    )
    logger.info(
        f"{payload.get('username')} updated {account_payable.displayname} Invoice"
    )
    return account_payable
    

@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_payable(
    id: int, 
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db)
):
    check_user_global_settings(payload=payload)
    AccountPayable.validate_id(account_payable_id=id, db=db)
    payable = AccountPayable.delete_account_payable(account_payable_id=id, db=db)
    logger.info(
        f"{payload.get('username')} deleted {payable.displayname} Invoice"
    )
    return {"detail": "Invoice deleted successfully"}
