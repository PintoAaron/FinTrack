from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session


from model.models import Client
from schemas.asset_category import DeleteResponse
from schemas.client import ClientIn, ClientOut
from services.auth import IsAuthenticated, get_token_payload
from services.cache import Cache
from utils.checker import check_user_global_settings
from utils.log import Log

from database.connection import get_db


logger = Log(__name__)


router = APIRouter(prefix="/clients", tags=["CLIENT"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[ClientOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_clients():
    return Client.get_all_clients()


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=ClientOut,
    dependencies=[Depends(IsAuthenticated())],
)
def add_client(
    client_item: ClientIn,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db)
):
    check_user_global_settings(payload=payload)
    Client.validate_client(client_data=client_item, db=db)
    new_client = Client.create_client(client_data=client_item, db=db)
    logger.info(
        f"{payload.get('username')} created a new client: {new_client.company_name}"
    )
    return new_client


@router.get(
    "/{id}", response_model=ClientOut, dependencies=[Depends(IsAuthenticated())]
)
def get_client(id: int, db: Session = Depends(get_db)):
    Client.validate_id(client_id=id, db=db)
    return Client.get_client_by_id(client_id=id, db=db)


@router.put(
    "/{id}", response_model=ClientOut, dependencies=[Depends(IsAuthenticated())]
)
def update_client(
    id: int,
    client_item: ClientIn,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db)
):
    check_user_global_settings(payload=payload)
    Client.validate_id(client_id=id, db=db)
    client = Client.update_client(client_id=id, client_data=client_item, db=db)
    logger.info(
        f"{payload.get('username')} updated client: {client.company_name}"
    )
    return client


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_client(
    id: int,
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db)
):
    check_user_global_settings(payload=payload)
    Client.validate_id(client_id=id, db=db)
    # models.Asset.check_if_client_in_use(client_id=id)
    # models.Inventory.check_if_client_in_use(client_id=id)
    client = Client.delete_client(client_id=id, db=db)
    logger.info(
        f"{payload.get('username')} deleted client with id: {client.company_name}"
    )
    return {"detail": "Client deleted successfully"}
