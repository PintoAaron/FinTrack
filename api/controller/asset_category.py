from utils.log import Log
from utils.checker import check_user_global_settings
from services.cache import Cache
from services.auth import IsAuthenticated, get_token_payload
from schemas.asset_category import AssetCatBase, AssetCatOut, DeleteResponse
from model import models
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from database.connection import get_db

logger = Log(__name__)

redis_cache = Cache()


router = APIRouter(prefix="/asset_category", tags=["ASSET CATEGORY"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[AssetCatOut],
    dependencies=[Depends(IsAuthenticated())],
)
async def get_all_asset_category(db: Session = Depends(get_db)):
    asset_categories = (
        db.query(
            models.Asset_Category,
            func.count(case((models.Asset.is_active == True, 1))
                       ).label("asset_count"),
        )
        .join(
            models.Asset,
            models.Asset.asset_cat_id == models.Asset_Category.id,
            isouter=True,
        )
        .filter(models.Asset_Category.is_active == True)
        .group_by(models.Asset_Category.id)
        .order_by(models.Asset_Category.created_at.desc())
        .all()
    )

    asset_categories = [
        AssetCatOut(**asset.__dict__, asset_count=asset_count)
        for asset, asset_count in asset_categories
    ]

    return asset_categories


@router.get(
    "/{id}", response_model=AssetCatOut, dependencies=[Depends(IsAuthenticated())]
)
def get_asset_category(id: int, db: Session = Depends(get_db)):
    result = (
        db.query(
            models.Asset_Category,
            func.count(case((models.Asset.is_active == True, 1))
                       ).label("asset_count"),
        )
        .join(
            models.Asset,
            models.Asset.asset_cat_id == models.Asset_Category.id,
            isouter=True,
        )
        .filter(models.Asset_Category.id == id, models.Asset_Category.is_active == True)
        .group_by(models.Asset_Category.id)
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Asset Category - Category does not exist",
        )

    category, asset_count = result

    asset_category = AssetCatOut(**category.__dict__, asset_count=asset_count)

    return asset_category


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=AssetCatOut,
    dependencies=[Depends(IsAuthenticated())],
)
def create_asset_category(
    ass_cat: AssetCatBase, payload: dict = Depends(get_token_payload)
):
    check_user_global_settings(payload=payload)
    is_asset = models.Asset_Category.validate_category(category_data=ass_cat)
    if is_asset:
        category = models.Asset_Category.get_category_by_name(
            ass_cat.asset_category_name
        )
    else:
        category = models.Asset_Category.create_category(category_data=ass_cat)
    logger.info(
        f"{payload.get('username')} created asset category: {ass_cat.asset_category_name}"
    )
    return category


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=AssetCatOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_asset_cat(
    id: int, updated_cat: AssetCatBase, payload: dict = Depends(get_token_payload)
):
    check_user_global_settings(payload=payload)
    models.Asset_Category.validate_id(category_id=id)
    models.Asset_Category.check_existing_asset_category_name(
        category_id=id, category_name=updated_cat.asset_category_name
    )
    category, old_category_name = models.Asset_Category.update_category(
        category_id=id, category_data=updated_cat
    )
    logger.info(
        f"{payload.get('username')} updated asset category: {old_category_name} to {category.asset_category_name}"
    )
    return category


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_asset_cat(id: int, payload: dict = Depends(get_token_payload)):
    check_user_global_settings(payload=payload)
    models.Asset_Category.validate_id(category_id=id)
    models.Asset.check_if_asset_category_in_use(category_id=id)
    category = models.Asset_Category.delete_category(category_id=id)
    logger.info(
        f"{payload.get('username')} deleted asset category: {category.asset_category_name}"
    )
    return {"detail": "category successfully deleted"}
