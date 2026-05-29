from utils.log import Log
from utils.checker import check_user_global_settings
from services.cache import Cache
from services.auth import IsAuthenticated, get_token_payload
from schemas.department import DeptBase, DeptOut
from schemas.asset_category import DeleteResponse
from model import models
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from database.connection import get_db

logger = Log(__name__)

redis_cache = Cache()


router = APIRouter(prefix="/departments", tags=["DEPARTMENTS"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[DeptOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_departments(db: Session = Depends(get_db)):
    departments = (
        db.query(
            models.Department,
            func.count(case((models.User.is_active == True, 1))).label("user_count"),
        )
        .join(
            models.User,
            models.User.department_id == models.Department.id,
            isouter=True,
        )
        .filter(models.Department.is_active == True)
        .group_by(models.Department.id)
        .order_by(models.Department.created_at.desc())
        .all()
    )

    departments = [
        DeptOut(**department.__dict__, user_count=user_count)
        for department, user_count in departments
    ]

    return departments


@router.get("/{id}", response_model=DeptOut, dependencies=[Depends(IsAuthenticated())])
def get_department(id: int, db: Session = Depends(get_db)):
    result = (
        db.query(
            models.Department,
            func.count(case((models.User.is_active == True, 1))).label("user_count"),
        )
        .join(
            models.User,
            models.User.department_id == models.Department.id,
            isouter=True,
        )
        .filter(models.Department.id == id, models.Department.is_active == True)
        .group_by(models.Department.id)
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Department  - Department does not exist",
        )

    department, user_count = result

    department = DeptOut(**department.__dict__, user_count=user_count)

    return department


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=DeptOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_department(department: DeptBase, payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    models.Department.validate_department_name(department_data=department)
    new_dept = models.Department.create_department(department_data=department)
    logger.info(
        f"{payload.get('username')} created {new_dept.dept_name} department"
    )
    return new_dept


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=DeptOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_department(
    id: int,
    update_department_data: DeptBase,
    payload: dict = Depends(get_token_payload),
):
    check_user_global_settings(payload=payload)
    models.Department.validate_id(department_id=id)
    models.Department.check_existing_department_name(
        department_id=id, department_name=update_department_data.dept_name
    )
    department, old_department_name = models.Department.update_department(
        department_id=id, department_data=update_department_data
    )
    logger.info(
        f"{payload.get('username')} updated {old_department_name} department to {department.dept_name} department"
    )
    return department


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_department(id: int, payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    models.Department.validate_id(department_id=id)
    models.User.check_if_user_exists_in_department(department_id=id)
    department = models.Department.delete_department(department_id=id)
    logger.info(
        f"{payload.get('username')} deleted {department.dept_name} department"
    )
    return {"detail": "Department deleted successfully"}
