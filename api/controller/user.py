from utils.log import Log
from utils.generator import generate_random_password
from utils.checker import check_user_manage_accounts
from services.auth import AuthService, IsAuthenticated, get_token_payload
from schemas.user import CreateUser, EditUser, UserBase
from schemas.asset_category import DeleteResponse
from model import models
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from cron.task import send_new_user_email_task
from database.connection import get_db

logger = Log(__name__)


router = APIRouter(prefix="/users", tags=["USERS"])


@router.get("/profile", response_model=UserBase, status_code=status.HTTP_200_OK)
def get_current_user(
    user: dict = Depends(IsAuthenticated()), db: Session = Depends(get_db)
):
    current_user = (
        db.query(models.User).filter(models.User.id == user.get("id")).first()
    )
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Error - User not found"
        )
    return current_user


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[UserBase],
    dependencies=[Depends(IsAuthenticated())],
)
def get_users(
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
    filterby: Optional[str] = Query(None, alias="filterby"),
):
    check_user_manage_accounts(payload=payload)

    query = db.query(models.User)

    if filterby:
        query = query.filter_by(status=filterby.capitalize())

    return query.filter_by(is_active=True).order_by(models.User.created_at.desc()).all()


@router.get("/{id}", response_model=UserBase, dependencies=[Depends(IsAuthenticated())])
def get_user(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_user_manage_accounts(payload=payload)
    user = (
        db.query(models.User)
        .filter(models.User.id == id, models.User.is_active == True)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown User - User does not exist",
        )

    return user


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=UserBase,
    dependencies=[Depends(IsAuthenticated())],
)
def create_user(
    user_data: CreateUser,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_user_manage_accounts(payload=payload)

    role_q = (
        db.query(models.Role)
        .filter(models.Role.id == user_data.role_id, models.Role.is_active == True)
        .first()
    )
    department_q = (
        db.query(models.Department)
        .filter_by(id=user_data.department_id, is_active=True)
        .first()
    )

    if not role_q:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Role - Role does not exist",
        )

    if not department_q:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Department - Department does not exist",
        )

    existing_user = (
        db.query(models.User).filter(
            models.User.email == user_data.email).first()
    )
    user_data.password = generate_random_password()

    if existing_user:
        if existing_user.is_active:
            raise HTTPException(
                status_code=status.HTTP_406_NOT_ACCEPTABLE,
                detail="E-mail already registered",
            )
        else:
            existing_user.is_active = True
            existing_user.user_name = user_data.user_name
            existing_user.role_id = user_data.role_id
            existing_user.department_id = user_data.department_id
            existing_user.password = AuthService.hash(user_data.password)
            db.commit()
            db.refresh(existing_user)
            send_new_user_email_task.delay(
                email=existing_user.email, password=user_data.password
            )
            logger.info(
                f"{payload.get('username')} created new user: {existing_user.user_name}"
            )
            return existing_user

    new_user = models.User(**user_data.model_dump())
    new_user.password = AuthService.hash(user_data.password)

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    send_new_user_email_task.delay(
        email=new_user.email, password=user_data.password)
    logger.info(
        f"{payload.get('username')} created new user: {new_user.user_name}"
    )
    return new_user


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=UserBase,
    dependencies=[Depends(IsAuthenticated())],
)
def update_user(
    id: int,
    updated_user: EditUser,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_user_manage_accounts(payload=payload)

    user_query = db.query(models.User).filter(
        models.User.id == id, models.User.is_active == True
    )
    n_user = user_query.first()

    role_q = (
        db.query(models.Role)
        .filter(models.Role.id == updated_user.role_id, models.Role.is_active == True)
        .first()
    )

    department_q = (
        db.query(models.Department)
        .filter_by(id=updated_user.department_id, is_active=True)
        .first()
    )

    if not n_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown User - User does not exist",
        )

    if not role_q:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Role - Role does not exist",
        )

    if not department_q:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Department - Department does not exist",
        )

    user_query.update(updated_user.model_dump(), synchronize_session=False)
    db.commit()
    logger.info(f"{payload.get('username')} updated user: {n_user.user_name}")
    return user_query.first()


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_user(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_user_manage_accounts(payload=payload)

    user = (
        db.query(models.User)
        .filter(models.User.id == id, models.User.is_active == True)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown User - User does not exist",
        )

    if db.query(models.Requisition).filter_by(user_id=user.id, is_active=True).first():
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="User Cannot be Deleted -  User has active requests",
        )

    user.is_active = False
    user.is_verified = False
    db.commit()
    logger.info(f"{payload.get('username')} deleted user: {user.user_name}")
    return {"detail": "User deleted successfully"}
