import base64
import json
from datetime import date, datetime
from typing import List

from fastapi import (APIRouter, Depends, File, Form, HTTPException, UploadFile,
                     status)
from sqlalchemy.orm import Session, joinedload

from cron.task import delete_cloud_images_task, upload_asset_images_task
from database.connection import get_db
from model import models
from schemas.asset import AssetOut, CreateAsset
from schemas.asset_category import DeleteResponse
from services.auth import IsAuthenticated, get_token_payload
from utils.checker import check_if_user_is_permitted
from utils.log import Log

logger = Log(__name__)


router = APIRouter(prefix="/assets", tags=["ASSET"])

model = "asset"


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=List[AssetOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_assets(db: Session = Depends(get_db)):
    assets = (
        db.query(models.Asset)
        .options(joinedload(models.Asset.images), joinedload(models.Asset.supplier))
        .filter_by(is_active=True)
        .order_by(models.Asset.created_at.desc())
        .all()
    )
    return assets


@router.get("/{id}", response_model=AssetOut, dependencies=[Depends(IsAuthenticated())])
def get_asset(id: int, db: Session = Depends(get_db)):
    asset = (
        db.query(models.Asset)
        .options(joinedload(models.Asset.images), joinedload(models.Asset.supplier))
        .filter(models.Asset.id == id, models.Asset.is_active == True)
        .first()
    )

    if not asset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Asset - Asset does not exist",
        )

    return asset


@router.get(
    "/asset_category/{id}",
    response_model=List[AssetOut],
    dependencies=[Depends(IsAuthenticated())],
)
def get_asset_by_cat(id: int, db: Session = Depends(get_db)):
    is_asset_cat = (
        db.query(models.Asset_Category.id)
        .filter(models.Asset_Category.id == id, models.Asset_Category.is_active == True)
        .scalar()
        is not None
    )

    if not is_asset_cat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Asset Category - Category does not exist",
        )

    asset = (
        db.query(models.Asset)
        .options(joinedload(models.Asset.images), joinedload(models.Asset.supplier))
        .filter(models.Asset.asset_cat_id == id, models.Asset.is_active == True)
        .all()
    )

    if not asset:
        raise HTTPException(
            status_code=status.HTTP_200_OK,
            detail="Asset Category is empty",
        )

    return asset


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=AssetOut,
    dependencies=[Depends(IsAuthenticated())],
)
async def create_asset(
    asset_id: str = Form(None),
    asset_name: str = Form(None),
    description: str = Form(None),
    purchase_date: date = Form(default=date.today()),
    asset_cat_id: int = Form(None),
    manufacturer: str = Form(None),
    brand: str = Form(None),
    asset_user: str = Form(None),
    supplier_id: int = Form(None),
    cost_price: float = Form(None),
    cost_currency: str = Form(default="GHC"),
    images: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="write")

    asset_data = CreateAsset(
        asset_id=asset_id,
        asset_name=asset_name,
        description=description,
        purchase_date=purchase_date,
        asset_cat_id=asset_cat_id,
        manufacturer=manufacturer,
        brand=brand,
        asset_user=asset_user,
        supplier_id=supplier_id,
        cost_price=cost_price,
        cost_currency=cost_currency,
    )

    if not asset_data.asset_name.strip():
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Error - Asset name cannot be empty",
        )
    if (
        not db.query(models.Asset_Category)
        .filter_by(id=asset_data.asset_cat_id, is_active=True)
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Asset Category - Category does not exist",
        )
    if (
        not db.query(models.Supplier)
        .filter_by(id=asset_data.supplier_id, is_active=True)
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Supplier - Supplier does not exist",
        )
    if (
        db.query(models.Asset)
        .filter_by(asset_id=asset_data.asset_id, is_active=True)
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail=f"Error - Asset with asset_id {asset_data.asset_id} already exists",
        )
    if asset_data.cost_price <= 0:
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Invalid Cost Price - Price must be greater than 0",
        )

    displayname = models.Asset.generate_displayname(datetime.now())

    new_asset = models.Asset(**asset_data.model_dump(), displayname=displayname)
    db.add(new_asset)
    db.commit()
    db.refresh(new_asset)

    if images:
        image_data = []
        for image in images:
            content = image.file.read()
            image_data.append(
                {
                    "filename": image.filename,
                    "content_type": image.content_type,
                    "content": base64.b64encode(content).decode("utf-8"),
                }
            )
        upload_asset_images_task.delay(new_asset.id, image_data)
    logger.info(f"{payload.get('username')} added a new asset - {new_asset.asset_name}")
    return new_asset


@router.put(
    "/{id}",
    status_code=status.HTTP_202_ACCEPTED,
    response_model=AssetOut,
    dependencies=[Depends(IsAuthenticated())],
)
def update_asset(
    id: int,
    asset_id: str = Form(None),
    asset_name: str = Form(None),
    description: str = Form(None),
    purchase_date: date = Form(None),
    asset_cat_id: int = Form(None),
    manufacturer: str = Form(None),
    brand: str = Form(None),
    asset_user: str = Form(None),
    supplier_id: int = Form(None),
    cost_price: float = Form(None),
    cost_currency: str = Form(None),
    image_urls: str = Form(None),
    images: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_token_payload),
):
    check_if_user_is_permitted(payload=payload, model=model, action="update")

    if image_urls:
        try:
            image_urls = json.loads(image_urls)
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid JSON format for image_urls",
            )

    updated_asset = CreateAsset(
        asset_id=asset_id,
        asset_name=asset_name,
        description=description,
        purchase_date=purchase_date,
        asset_cat_id=asset_cat_id,
        manufacturer=manufacturer,
        brand=brand,
        asset_user=asset_user,
        supplier_id=supplier_id,
        cost_price=cost_price,
        cost_currency=cost_currency,
    )
    asset_query = (
        db.query(models.Asset)
        .options(joinedload(models.Asset.images), joinedload(models.Asset.supplier))
        .filter(models.Asset.id == id, models.Asset.is_active == True)
    )
    asset = asset_query.first()

    asset_cat_q = (
        db.query(models.Asset_Category)
        .filter(
            models.Asset_Category.id == updated_asset.asset_cat_id,
            models.Asset_Category.is_active == True,
        )
        .first()
    )

    if not asset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Asset - Asset does not exist",
        )

    if not asset_cat_q:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknow Asset Category - Category does not exist",
        )
    if updated_asset.cost_price <= 0:
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="Invalid Cost Price - price must be greater than 0",
        )

    image_data = []
    if images:
        for image in images:
            content = image.file.read()
            image_data.append(
                {
                    "filename": image.filename,
                    "content_type": image.content_type,
                    "content": base64.b64encode(content).decode("utf-8"),
                }
            )
    upload_asset_images_task.delay(asset_id=id, images=image_data, image_ids=image_urls)

    asset_query.update(updated_asset.model_dump(), synchronize_session=False)
    db.commit()
    db.refresh(asset)
    logger.info(f"{payload.get('username')} updated asset - {asset.asset_name}")
    return asset


@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
    response_model=DeleteResponse,
    dependencies=[Depends(IsAuthenticated())],
)
def delete_asset(
    id: int, db: Session = Depends(get_db), payload: dict = Depends(get_token_payload)
):
    check_if_user_is_permitted(payload=payload, model=model, action="delete")

    asset = (
        db.query(models.Asset)
        .options(joinedload(models.Asset.images), joinedload(models.Asset.supplier))
        .filter(models.Asset.id == id, models.Asset.is_active == True)
        .first()
    )

    if not asset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Asset - Asset does not exist",
        )
    models.RequisitionItem.check_if_asset_in_use(asset_id=id, db=db)
    models.PurchaseRequestItem.check_if_asset_in_use(asset_id=id, db=db)
    asset.is_active = False
    images = models.Asset_Image.get_images(asset_id=id, db=db)
    if images:
        models.Asset_Image.delete_images(asset_id=id, db=db)
        delete_cloud_images_task.delay(images)
    db.commit()
    logger.info(f"{payload.get('username')} deleted asset - {asset.asset_name}")
    return {"detail": "Asset deleted successfully"}
