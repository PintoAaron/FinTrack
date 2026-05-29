from typing import List

from fastapi import APIRouter, Depends, status

from schemas import reports
from services.auth import IsAuthenticated, get_token_payload
from services.cache import Cache
from services.manager import (RequestQuery, assertquery, inventoryquery,
                              purchaserequestquery, accountpayablequery,
                              accountreceivablequery)
from utils.checker import check_user_is_permitted_to_approve_or_release

redis_cache = Cache()


router = APIRouter(prefix="/reports", tags=["REPORTS"])


@router.get(
    "/asset",
    status_code=status.HTTP_200_OK,
    response_model=reports.ReportAssetOut,
    dependencies=[Depends(IsAuthenticated())],
)
def asset_report():
    asset_report = redis_cache.get_cache(key="asset_report")
    if not asset_report:
        asset_report = assertquery.asset_report()
        redis_cache.set_cache(key="asset_report", value=asset_report)
    return asset_report


@router.get(
    "/inventory",
    status_code=status.HTTP_200_OK,
    response_model=reports.ReportInventoryOut,
    dependencies=[Depends(IsAuthenticated())],
)
def inventory_report():
    inventory_report = redis_cache.get_cache(key="inventory_report")
    if not inventory_report:
        inventory_report = inventoryquery.inventory_report()
        redis_cache.set_cache(key="inventory_report", value=inventory_report)
    return inventory_report


@router.get(
    "/requisition",
    status_code=status.HTTP_200_OK,
    response_model=reports.ReportRequisitionOut,
    dependencies=[Depends(IsAuthenticated())],
)
def requisition_report(payload: dict = Depends(get_token_payload)):
    user_id = payload.get("id")
    report = RequestQuery(user_id=user_id)
    if check_user_is_permitted_to_approve_or_release(payload=payload):
        user_id = 0
    cache_key = f"requisition_report_{user_id}"
    requisition_report = redis_cache.get_cache(key=cache_key)
    if not requisition_report:
        requisition_report = report.requisition_report()
        redis_cache.set_cache(key=cache_key, value=requisition_report)
    return requisition_report


@router.get(
    "/purchase",
    status_code=status.HTTP_200_OK,
    response_model=reports.ReportPurchaseRequestOut,
    dependencies=[Depends(IsAuthenticated())],
)
def purchase_request_report():
    purchase_request_report = redis_cache.get_cache(key="purchase_request_report")
    if not purchase_request_report:
        purchase_request_report = purchaserequestquery.purchase_request_report()
        redis_cache.set_cache(
            key="purchase_request_report", value=purchase_request_report
        )
    return purchase_request_report


@router.get(
    "/account_payable",
    status_code=status.HTTP_200_OK,
    response_model=reports.ReportAccoutingPayableOut,
    dependencies=[Depends(IsAuthenticated())],
)
def account_payable_report():
    account_payable_report = redis_cache.get_cache(key="account_payable_report")
    if not account_payable_report:
        account_payable_report = accountpayablequery.account_payable_report()
        redis_cache.set_cache(
            key="account_payable_report", value=account_payable_report
        )
    return account_payable_report



@router.get(
    "/account_receivable",
    status_code=status.HTTP_200_OK,
    response_model=reports.ReportAccoutingReceivableOut,
    dependencies=[Depends(IsAuthenticated())],
)
def account_receivable_report():
    account_receivable_report = redis_cache.get_cache(key="account_receivable_report")
    if not account_receivable_report:
        account_receivable_report = accountreceivablequery.account_receivable_report()
        redis_cache.set_cache(
            key="account_receivable_report", value=account_receivable_report
        )
    return account_receivable_report



@router.get(
    "/asset/total_assets_per_month/{year}",
    status_code=status.HTTP_200_OK,
    response_model=List[reports.AssetsPerMonth],
    dependencies=[Depends(IsAuthenticated())],
)
def assets_added_per_month(year: int):
    assets_per_month = redis_cache.get_cache(key=f"assets_per_month_{year}")
    if not assets_per_month:
        assets_per_month = assertquery.get_assets_added_per_month(year)
        redis_cache.set_cache(key=f"assets_per_month_{year}", value=assets_per_month)
    return assets_per_month


@router.get(
    "/inventory/requests_per_month/{year}",
    status_code=status.HTTP_200_OK,
    response_model=List[reports.RequestPerMonth],
    dependencies=[Depends(IsAuthenticated())],
)
def requests_per_month(year: int, payload: dict = Depends(get_token_payload)):
    user_id = payload.get("id")
    if check_user_is_permitted_to_approve_or_release(payload=payload):
        user_id = 0
    cache_key = f"inventory_requests_per_month_{user_id}_{year}"

    inventory_requests_per_month = redis_cache.get_cache(key=cache_key)
    if not inventory_requests_per_month:
        inventory_requests_per_month = (
            inventoryquery.groupby_requested_inventory_per_month(year, user_id)
        )
        redis_cache.set_cache(
            key=cache_key,
            value=inventory_requests_per_month,
        )
    return inventory_requests_per_month


@router.get(
    "/requisition/total_requisition_per_month/{year}",
    status_code=status.HTTP_200_OK,
    response_model=List[reports.TotalRequisitionPerMonth],
    dependencies=[Depends(IsAuthenticated())],
)
def total_requisition_per_month(year: int, payload: dict = Depends(get_token_payload)):
    user_id = payload.get("id")
    report = RequestQuery(user_id=user_id)
    if check_user_is_permitted_to_approve_or_release(payload=payload):
        user_id = 0
    cache_key = f"requisition_per_month_report_{user_id}"
    requisition_per_month = redis_cache.get_cache(key=cache_key)
    if not requisition_per_month:
        requisition_per_month = report.get_requests_per_month(year)
        redis_cache.set_cache(
            key=f"requisition_per_month_{year}", value=requisition_per_month
        )
    return requisition_per_month
