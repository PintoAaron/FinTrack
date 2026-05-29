from utils.log import Log
from utils.checker import check_user_global_settings
from services.auth import IsAuthenticated, get_token_payload
from schemas.accounting import AccountSettingsIn, AccountSettingsOut
from model.models import AccountSettings

from fastapi import APIRouter, Depends, status


logger = Log(__name__)


router = APIRouter(prefix="/account-settings", tags=["ACCOUNT - SETTINGS"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=AccountSettingsOut,
    dependencies=[Depends(IsAuthenticated())],
)
def get_settings():
    return AccountSettings.get_account_settings()

    

@router.patch(
    "",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=AccountSettingsOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_settings(
    update_data: AccountSettingsIn,
    payload: dict = Depends(get_token_payload),
):
    check_user_global_settings(payload=payload)
    logger.info(
        f"{payload.get('username')} updated account settings"
    )
    return AccountSettings.update_account_settings(update_data=update_data)
