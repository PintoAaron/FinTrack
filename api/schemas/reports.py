from typing import List

from pydantic import BaseModel


class RankRequestedInventory(BaseModel):
    inventory_id: int
    inventory_name: str
    total_quantity: int


class RankRequestedCategory(BaseModel):
    inventory_category_id: int
    inventory_category_name: str
    total_orders: int


class RankRequestedUser(BaseModel):
    user_id: int
    user_name: str
    total_orders: int


class RequestPerMonth(BaseModel):
    month: str
    total_orders: int


class TotalInventory(BaseModel):
    total_inventory: int


class TotalAssets(BaseModel):
    total_assets: int


class TotalRequisition(BaseModel):
    total_requests: int


class TotalRequisitionPerMonth(BaseModel):
    month: str
    total_requests: int


class TotalAssetsPerCategory(BaseModel):
    asset_category_name: str
    total_assets: int


class AssetsPerMonth(BaseModel):
    month: str
    total_orders: int


class TotalInventoryCategory(BaseModel):
    total_inventory_category: int


class TotalAssetsCategory(BaseModel):
    total_assets_category: int


class ReportAssetOut(BaseModel):
    total_assets: int
    total_new_assets: int
    total_assets_category: int
    total_assets_per_category: List[TotalAssetsPerCategory]


class ReportInventoryOut(BaseModel):
    total_inventory: int
    low_stock_inventory: int
    total_inventory_category: int
    total_requested_inventory: int
    most_requested_inventory: List[RankRequestedInventory]


class ReportRequisitionOut(BaseModel):
    total_requests: int
    purchase_requests: int
    returns: int
    pending_requests: int
    approved_requests: int
    rejected_requests: int
    completed_requests: int
    new_requests: int
    closed_requests: int


class ReportPurchaseRequestOut(BaseModel):
    new_purchase_requests: int
    quotations_requested: int
    purchase_orders: int
    pending_purchase_requests: int
    closed_purchase_requests: int
    total_purchase_requests: int


class ReportAccoutingPayableOut(BaseModel):
    total_invoices: int
    total_unpaid_invoices: int
    total_paid_invoices: int
    total_partially_paid_invoices: int


class ReportAccoutingReceivableOut(BaseModel):
    total_invoices: int
    total_unpaid_invoices: int
    total_paid_invoices: int
    total_partially_paid_invoices: int
