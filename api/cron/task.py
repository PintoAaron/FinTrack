import asyncio
import base64
from datetime import datetime
from typing import List

from cron import celery_app
from model.models import (AccountPayable, Asset_Image, Inventory,
                          Inventory_Image, PurchaseOrder, PurchaseOrderItem,
                          PurchaseRequest, PurchaseRequestItem, Requisition,
                          Return, ReturnItem)
from schemas.purchase_order import CreatePurchaseOrder
from schemas.quotation import CreateQuotation
from services.email_service import send_mail_to_new_user
from utils.generator import process_purchase_order, process_quotation
from utils.log import Log
from utils.session import DBSession
from utils.uploader import (delete_image_from_storage_bucket,
                            upload_image_to_storage_bucket_and_produce_url)

logger = Log(__name__)


@celery_app.task(auto_retry=True, max_retries=3)
def upload_asset_images_task(asset_id: int, images, image_ids: List[int] = None):
    if image_ids:
        removed_images = Asset_Image.update_images(
            asset_id=asset_id, image_ids=image_ids
        )

        if removed_images:
            delete_image_from_storage_bucket(removed_images)

    if images:
        image_bytes_list = []
        for image in images:
            content = base64.b64decode(image["content"])
            image_bytes_list.append(
                {
                    "filename": image["filename"],
                    "content_type": image["content_type"],
                    "content": content,
                }
            )
        urls = upload_image_to_storage_bucket_and_produce_url(image_bytes_list)
        Asset_Image.add_images(asset_id=asset_id, image_data=urls)

    logger.info("Asset images updated")
    return True


@celery_app.task(auto_retry=True, max_retries=3)
def upload_inventory_images_task(
    inventory_id: int, images, image_ids: List[int] = None
):
    if image_ids:
        removed_images = Inventory_Image.update_images(
            inventory_id=inventory_id, image_ids=image_ids
        )

        if removed_images:
            delete_image_from_storage_bucket(removed_images)

    if images:
        image_bytes_list = []
        for image in images:
            content = base64.b64decode(image["content"])
            image_bytes_list.append(
                {
                    "filename": image["filename"],
                    "content_type": image["content_type"],
                    "content": content,
                }
            )
        urls = upload_image_to_storage_bucket_and_produce_url(image_bytes_list)
        Inventory_Image.add_images(inventory_id=inventory_id, image_data=urls)

    logger.info("Inventory images updated")
    return True


@celery_app.task(auto_retry=True, max_retries=3)
def delete_cloud_images_task(image_urls: list):
    delete_image_from_storage_bucket(image_urls)


@celery_app.task(auto_retry=True, max_retries=3)
def process_quotation_request(quotation_id: int, qoutation: CreateQuotation):
    process_quotation(quotation_id=quotation_id, quotation_data=qoutation)


@celery_app.task(auto_retry=True, max_retries=3)
def process_purchase_order_request(
    quotation_id: int, purchase_order_data: CreatePurchaseOrder
):
    process_purchase_order(
        quotation_id=quotation_id, purchase_order_data=purchase_order_data
    )


@celery_app.task(auto_retry=True, max_retries=3)
def check_and_close_purchase_order_task(purchase_order_id: int):
    with DBSession() as db:
        with db.begin():
            purchase_order = (
                db.query(PurchaseOrder)
                .filter(PurchaseOrder.id == purchase_order_id)
                .first()
            )
            purchase_order_items = (
                db.query(PurchaseOrderItem)
                .filter(PurchaseOrderItem.purchase_order_id == purchase_order.id)
                .all()
            )
            purchase_request = (
                db.query(PurchaseRequest)
                .filter(PurchaseRequest.id == purchase_order.purchase_request_id)
                .first()
            )

            for item in purchase_order_items:
                if item.status == "received":
                    purchase_request_item = (
                        db.query(PurchaseRequestItem)
                        .filter(
                            PurchaseRequestItem.purchase_request_id
                            == purchase_request.id,
                            PurchaseRequestItem.inventory_id == item.inventory_id,
                        )
                        .first()
                    )
                    purchase_request_item.activity = "Received"
                    db.flush()

            if (
                not db.query(PurchaseOrderItem)
                .filter(
                    PurchaseOrderItem.purchase_order_id == purchase_order.id,
                    PurchaseOrderItem.status != "received",
                )
                .first()
            ):
                purchase_order.status = "closed"

                # create account payable
                displayname = AccountPayable.generate_displayname(datetime.now(), db)
                account_payable = AccountPayable(
                    supplier_id=purchase_order.supplier_id,
                    total_amount=purchase_order.total_amount,
                    purchase_order_id=purchase_order.id,
                    displayname=displayname,
                )
                db.add(account_payable)

                db.flush()
                logger.info(f"Purchase order closed: {purchase_order.displayname}")
                logger.info(
                    f"Account payable Invoice created - {account_payable.displayname}"
                )

            if (
                not db.query(PurchaseRequestItem)
                .filter(
                    PurchaseRequestItem.purchase_request_id == purchase_request.id,
                    PurchaseRequestItem.activity != "Received",
                )
                .first()
            ):
                purchase_request.status = "closed"
                db.flush()
                logger.info(f"Purchase request closed: {purchase_request.displayname}")


@celery_app.task(auto_retry=True, max_retries=3)
def create_purchase_request_task(user_id: int, items: List[dict]):
    with DBSession() as db:
        purchase = PurchaseRequest(user_id=user_id)
        db.add(purchase)
        db.flush()
        request_items = []
        for item in items:
            requested_item = (
                db.query(PurchaseRequestItem)
                .filter_by(inventory_id=item["inventory_id"])
                .first()
            )
            if requested_item:
                if requested_item.activity == "N/A":
                    requested_item.quantity += item["quantity"]
            else:
                request_items.append(
                    PurchaseRequestItem(**item, purchase_request_id=purchase.id)
                )

        if request_items:
            db.add_all(request_items)
        else:
            db.delete(purchase)
        db.commit()


@celery_app.task(auto_retry=True, max_retries=3)
def update_on_return_task(return_id: int):
    with DBSession() as db:
        return_object = Return.get_return_by_id(return_id, db)
        return_items = ReturnItem.get_return_items_by_return_id(return_id, db)
        for item in return_items:
            inventory = Inventory.get_inventory_by_id(item.inventory_id, db)
            inventory.quantity += item.quantity
        return_object.status = "Received"
        db.commit()
        logger.info(f"Return Items added to inventory: {return_object.displayname}")


@celery_app.task(auto_retry=True, max_retries=3)
def send_new_user_email_task(email: str, password: str):
    try:
        asyncio.run(send_mail_to_new_user(email=email, password=password))
        logger.info(f"Success - New account mail sent to {email}")
    except Exception as e:
        logger.error(f"Failure - New account mail not sent to {email} - {e}")


@celery_app.task(auto_retry=True, max_retries=3)
def check_consumption_data_for_return_items_task(requisition_id: int):
    with DBSession() as db:
        return_items = Requisition.check_consumption_data_for_return_items(
            requisition_id=requisition_id, db=db
        )
        if return_items:
            Requisition.update_has_returns(
                requisition_id=requisition_id, value=True, db=db
            )
        else:
            Requisition.update_has_returns(
                requisition_id=requisition_id, value=False, db=db
            )

        db.commit()


@celery_app.task(auto_retry=True, max_retries=3)
def create_requisition_returns_task(requisition_id: int):
    try:
        with DBSession() as db:
            requisition_object = (
                db.query(Requisition).filter(Requisition.id == requisition_id).first()
            )

            return_items = Requisition.check_consumption_data_for_return_items(
                requisition_id, db
            )

            displayname = Return.generate_displayname(datetime.now())

            if return_items:
                return_object = Return(
                    source_id=requisition_object.destination_id,
                    destination_id=requisition_object.destination_id,
                    user_id=requisition_object.user_id,
                    displayname=displayname,
                )
                db.add(return_object)
                db.flush()
                db.refresh(return_object)
                return_items = [
                    ReturnItem(**item, return_id=return_object.id)
                    for item in return_items
                ]
                db.add_all(return_items)
                db.commit()
    except Exception as e:
        logger.error(
            f"Error creating return for requisition with id: {requisition_id} - {e}"
        )
