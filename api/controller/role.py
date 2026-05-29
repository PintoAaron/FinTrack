from utils.log import Log
from utils.checker import check_user_global_settings
from services.cache import Cache
from services.auth import IsAuthenticated, get_token_payload
from schemas.role_permissions import PermissionOut
from schemas.role import RoleBase, RoleOut, SingleRoleOut
from schemas.asset_category import DeleteResponse
from model import models
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from database.connection import get_db

logger = Log(__name__)

redis_cache = Cache()


router = APIRouter(prefix="/roles", tags=["ROLES"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[RoleOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_roles(db: Session = Depends(get_db)):
    result = (
        db.query(
            models.Role,
            func.count(case((models.User.is_active == True, 1))
                       ).label("user_count"),
        )
        .join(models.User, models.User.role_id == models.Role.id, isouter=True)
        .filter(models.Role.is_active == True)
        .group_by(models.Role.id)
        .order_by(models.Role.created_at.desc())
        .all()
    )

    roles = [
        RoleOut(**role.__dict__, user_count=user_count) for role, user_count in result
    ]
    return roles


@router.get(
    "/{id}", response_model=SingleRoleOut, dependencies=[Depends(IsAuthenticated())]
)
def get_role(id: int, db: Session = Depends(get_db)):
    result = (
        db.query(
            models.Role,
            func.count(case((models.User.is_active == True, 1))).label("user_count"),
        )
        .join(models.User, models.User.role_id == models.Role.id, isouter=True)
        .filter(models.Role.id == id, models.Role.is_active == True)
        .group_by(models.Role.id)
        .first()
    )

    permissions = (
        db.query(models.RolePermissions)
        .filter(models.RolePermissions.role_id == id)
        .all()
    )
    permissions = [jsonable_encoder(permission) for permission in permissions]

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Role - Role does not exist",
        )

    role, user_count = result
    return SingleRoleOut(
        **role.__dict__, user_count=user_count, permissions=permissions
    )


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=RoleOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_role(
    role_data: RoleBase,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_user_global_settings(payload=payload)

    models.Role.validate_role_name(role_name=role_data.role_name, db=db)
    models.RolePermissions.validate_fields(permissions=role_data.role_permissions)
    role = models.Role.create_role(role=role_data, db=db)
    models.RolePermissions.create_permission(
        permissions=role_data.role_permissions, role_id=role.id, db=db
    )
    logger.info(f"{payload.get('username')} created new role: {role.role_name}")
    return role


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=RoleOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_role(
    id: int,
    updated_role: RoleBase,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_user_global_settings(payload=payload)

    models.Role.validate_role_id(role_id=id, db=db)
    models.RolePermissions.validate_fields(permissions=updated_role.role_permissions)
    models.Role.check_existing_role_name(
        role_id=id, role_name=updated_role.role_name, db=db
    )
    role = models.Role.update_role(role_id=id, role=updated_role, db=db)
    models.RolePermissions.update_permission(
        permissions=updated_role.role_permissions, role_id=id, db=db
    )
    logger.info(f"{payload.get('username')} updated role: {role.role_name}")
    return role


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_role(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_user_global_settings(payload=payload)

    role = (
        db.query(models.Role)
        .filter(models.Role.id == id, models.Role.is_active == True)
        .first()
    )

    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Role - Role does not exist",
        )

    if (
        db.query(models.User)
        .filter(models.User.role_id == id, models.User.is_active == True)
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot Be Deleted: Role has users",
        )

    role.is_active = False
    db.commit()
    logger.info(f"{payload.get('username')} deleted role: {role.role_name}")
    return {"detail": "Role deleted successfully"}


@router.get(
    "/{id}/permissions",
    response_model=List[PermissionOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_permission(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_user_global_settings(payload=payload)

    perm = (
        db.query(models.RolePermissions)
        .filter(models.RolePermissions.role_id == id)
        .all()
    )

    return perm
