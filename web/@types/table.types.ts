import {
  IRoleType,
  ISupplierType,
  StorageType,
  QuotationType,
  IClientType,
  PayableType,
  ReceivableType,
  ReceivableItems,
} from './general.types'

export interface DepartmentData {
  id: number
  departmentCode: string
  departmentName: string
  numberOfUsers: number
  createdDate: string
}

export interface StorageData extends StorageType {}

export interface QuotationData extends QuotationType {
  status: string
}

export interface RequisitionData {
  id: number
  displayname: string
  description: string
  destination: string
  status: string
  created_at: string
  user_name: string
}

export interface PayableData extends PayableType {}

export interface PayableViewData {
  item_name: string
  part_number: string
  quantity: number
  unit_price: number
  total_amount: number
}

export interface ReceivableData extends ReceivableType {}

export interface IRequisitionReturnsData {
  displayname: string
  return_id: string
  description: string
  source: string
  destination: string
  created_at: string
}

export interface RequisitionNewRequestData {
  inventory_id: string
  quantity: number
  technical_specification: string
  asset_id: string
}

export interface ReceivableInvoiceData extends ReceivableItems {}

export interface ViewRequestionData extends RequisitionNewRequestData {
  activity: string
}

export interface RData extends IRoleType {}

export interface PurchaseData {
  id: number
  displayname: string
  description: string
  status: string
  created_at: string
}

export interface IPurchaseReturnsData {
  return_id: string
  description: string
  source: string
  destination: string
  created_at: string
}

export interface PurchaseNewRequestData {
  inventory_id: number
  quantity: number
  inventory_name: string
  part_number: string
  technical_specification: string
  asset_id: number
  asset_name: string
}

export interface ViewPurchaseRequestData extends PurchaseNewRequestData {
  activity: string
}

export interface SupplierData extends ISupplierType {}

export interface ClientData extends IClientType {}

export type User = {
  user_name: string
  role_id: number
  department_id: number
  email: string
}
