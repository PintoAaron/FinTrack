import random

from model.models import (PurchaseRequest, PurchaseRequestItem,
                          PurchaseRequestQuotation)
from schemas.purchase_order import CreatePurchaseOrder
from schemas.quotation import CreateQuotation
from utils.log import Log
from utils.session import DBSession

logger = Log(__name__)


def generate_random_password():
    return "".join(random.choices("abcdefghijklmnopqrstuvwxyz0123456789", k=8))


def update_quotation_status(quotation_id: int, status: str):
    with DBSession() as db:
        logger.info(f"Updating quotation {quotation_id} status to {status}")
        quotation = (
            db.query(PurchaseRequestQuotation)
            .filter(PurchaseRequestQuotation.id == quotation_id)
            .first()
        )
        logger.info(f"Quotation {quotation_id} status updated to {status}")
        quotation.status = status
        db.commit()


def update_purchase_request_items_activity(quotation_data, activity: str):
    with DBSession() as db:
        for item in quotation_data["items"]:
            db.query(PurchaseRequestItem).filter(
                PurchaseRequestItem.purchase_request_id
                == quotation_data["purchase_request_id"],
                PurchaseRequestItem.inventory_id == item["inventory_id"],
            ).update({"quotation_sent": True, "activity": activity})
        db.commit()


def update_purchase_request_if_one_item_has_been_quoted(
    purchase_request_id: int, status: str
):
    # check if one item has been quoted
    with DBSession() as db:
        is_item_quoted = (
            db.query(PurchaseRequestItem)
            .filter(
                PurchaseRequestItem.purchase_request_id == purchase_request_id,
                PurchaseRequestItem.quotation_sent == True,
            )
            .first()
        )
        if is_item_quoted:
            db.query(PurchaseRequest).filter(
                PurchaseRequest.id == purchase_request_id
            ).update({"status": status})
            db.commit()
            return True
        return False


def update_purchase_request_if_all_items_have_been_qouted(
    purchase_request_id: int, status: str
):
    # check if all items have been quoted
    with DBSession() as db:
        is_item_not_quoted = (
            db.query(PurchaseRequestItem)
            .filter(
                PurchaseRequestItem.purchase_request_id == purchase_request_id,
                PurchaseRequestItem.quotation_sent == False,
            )
            .first()
        )
        if is_item_not_quoted:
            return False

        db.query(PurchaseRequest).filter(
            PurchaseRequest.id == purchase_request_id
        ).update({"status": status})
        db.commit()
        return True


def process_quotation(quotation_id: int, quotation_data: CreateQuotation):
    update_quotation_status(quotation_id, "open")
    update_purchase_request_items_activity(
        quotation_data=quotation_data, activity="Quoted"
    )
    update_purchase_request_if_one_item_has_been_quoted(
        quotation_data["purchase_request_id"], "Pending"
    )
    update_purchase_request_if_all_items_have_been_qouted(
        quotation_data["purchase_request_id"], "Sent"
    )
    logger.info(f"Quotation {quotation_id} processed successfully")


def process_purchase_order(quotation_id: int, purchase_order_data: CreatePurchaseOrder):
    update_quotation_status(quotation_id, "closed")
    logger.info(f"1. Quotation {quotation_id} processed successfully")
    update_purchase_request_items_activity(
        quotation_data=purchase_order_data, activity="Ordered"
    )
    logger.info(f"2. Quotation {quotation_id} processed successfully")
    logger.info(f"Purchase Order for quotation {quotation_id} processed successfully")
