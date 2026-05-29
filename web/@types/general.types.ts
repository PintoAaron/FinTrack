import {
  basicDetailsSchema,
  purchaseInfoSchema,
} from '@/validation/assets.schema'
import {
  paymentInfoSchema,
  basicDetailsSchema as supplierBasicSchema,
} from '@/validation/supplier.schema'
import { requisitionNewItemSchema } from '@/validation/requisition.schema'
import {
  newInvoiceSchema,
  inoviceItemSchema,
} from '@/validation/receivable.schema'
import { purchaseNewItemSchema } from '@/validation/purchase.schema'
import { supplierSchema } from '@/validation/supplier.schema'
import { locationSchema } from '@/validation/inventory.schema'
import {
  settingsSchema,
  basicRoleSchema,
  roleSchema,
} from '@/validation/role.schema'
import { storageSchema } from '@/validation/storage.schema'
import { createUserSchema, updateUserSchema } from '@/validation/user.schema'

import { z } from 'zod'
import {
  clientSchema,
  basicDetailsSchema as clientBasicSchema,
  paymentInfoSchema as clientPurchaseSchema,
} from '@/validation/client.schema'

export type RequisitionNewItemSchemaType = z.infer<
  typeof requisitionNewItemSchema
>
export type AddNewReceivableInvoiceSchemaType = z.infer<
  typeof inoviceItemSchema
>

export type ReceivableItemSchema = z.infer<typeof newInvoiceSchema>

export type PurchaseNewItemSchemaType = z.infer<typeof purchaseNewItemSchema>

export type BasicDetailType = z.infer<typeof basicDetailsSchema>

export type SupplierBasicDetailType = z.infer<typeof supplierBasicSchema>

export type SupplierPaymentDetailType = z.infer<typeof paymentInfoSchema>

export type PurchaseInfoType = z.infer<typeof purchaseInfoSchema>

export type ClientBasicDetailType = z.infer<typeof clientBasicSchema>

export type ClientPurchaseInfoType = z.infer<typeof clientPurchaseSchema>

export type AddNewSupplierType = z.infer<typeof supplierSchema>

export type AddNewClientType = z.infer<typeof clientSchema>

export type LocationType = z.infer<typeof locationSchema>

export type RoleSettingsType = z.infer<typeof settingsSchema>

export type RoleBasicDetailType = z.infer<typeof basicRoleSchema>

export type AddNewRoleType = z.infer<typeof roleSchema>

export type AddNewStorageType = z.infer<typeof storageSchema>

export type AddNewUserType = z.infer<typeof createUserSchema>
export type UpdateUserType = z.infer<typeof updateUserSchema>

export type QuotationType = {
  id: number
  displayname: string
  purchcase_request_id: number
  supplier: {
    id: number
    company_name: string
    company_email: string
    company_number: string
  }
  tax: number
  total_amount: number
  shipping_method: string
  shipping_terms: string
  delivery_date: string
  comments: string
  created_at: string
  items: {
    id: number
    inventory: {
      id: number
      inventory_name: string
      part_number: string
      quantity: number
    }
    quantity: number
  }[]
}

export type PutQuotationType = {
  purchase_request_id: number
  supplier: number
  tax: number
  total_amount: number
  shipping_method: string
  shipping_terms: string
  delivery_date: string
  comments: string
  items: {
    inventory_id: number
    quantity: number
    rate: number
    amount: number
  }[]
  status: string
}

export interface IPayableReport {
  total_invoices: number
  total_not_paid: number
  total_fully_paid: number
  total_partial_payment: number
}

export interface ICreateReceivable {
  client_id: number
  summary: string
  items: ReceivableItems[]
  status: ACCOUNT_STATUS
  tax: number
  total_amount: number
}

export interface IRequisitionReport {
  total_requests: number
  pending_requests: number
  purchase_requests: number
  returns: 0
  approved_requests: number
  rejected_requests: number
  completed_requests: number
  new_requests: number
  closed_requests: number
}

export interface IPurchasingReport {
  closed_purchase_requests: number
  new_purchase_requests: number
  approved_purchase_requests: number
  quotations_requested: number
  pending_purchase_requests: number
  purchase_orders: number
  total_purchase_requests: number
}

export interface IReport {
  month: string
  total_orders: number
}

export type PayableItems = {
  id?: number
  inventory: {
    id: number
    inventory_name: string
    part_number: string
    quantity: number
  }
  quantity: number
  rate: number
  amount: number
  status: string
}

export type PayableType = {
  id: number
  displayname: string
  summary: string
  total_amount: number
  tax: number
  status: string
  amount_paid: number
  supplier: {
    id: number
    displayname: string
    company_name: string
    bank_name: string
    bank_account_name: string
    bank_account_number: string
  }
  purchase_order: {
    id?: number
    displayname: string
    items: PayableItems[]
  }
  created_at: string
}

export type ReceivableItems = {
  id?: number
  name: string
  quantity: number
  unit_price: number
  amount: number
}

export type ReceivableType = {
  id: number
  displayname: string
  summary: string
  total_amount: number
  tax: number
  status: string
  amount_paid: number
  client: {
    id: number
    displayname: string
    company_name: string
    bank_name: string
    bank_account_name: string
    bannk_account_number: string
  }
  items: ReceivableItems[]
  created_at: string
}

export type AccountSettingsType = {
  fiscal_year_start: string
  fiscal_year_end: string
  currency: string
  payable_invoice_prefix: string
  receivable_invoice_prefix: string
}

export interface IDepartment {
  id: number
  dept_name: string
  user_count: number
  created_at: string
}

export interface IRoles {
  id: number
  role_name: string
  user_count: number
  created_at: string
}

export interface PermissionOut {
  field: string
  read: boolean
  write: boolean
  update: boolean
  delete: boolean
}

export interface IRoleType {
  id: number
  role_name: string
  user_count: number
  system_settings: boolean
  global_settings: boolean
  manage_accounts: boolean
  approvals: boolean
  release: boolean
  backup_information: boolean
  created_at: string
  role_permissions: PermissionOut[]
}

export interface IStorageType {
  id: number
  name: string
  storage_type: string
  location: string
  inventory_count: number
  town: string
  date_created: string
}

export type StorageType = {
  id: number
  name: string
  storage_type: string
  location: string
  inventory_count: number
  town: string
  date_created: string
}

export interface IRequisition {
  id: number
  displayname: string
  inventory: {
    id: number
    inventory_name: string
    quantity: number
    description: string
    unit: string
    part_number: string
    dimensions: string
    dimensions_unit: string
    inventory_category: {
      id: number
      inventory_category_name: string
      inventory_count: number
      created_at: string
    }
    weight: string
    weight_unit: string
    brand: string
    cost_price: number
    cost_currency: string
    max_level: number
    min_level: number
    location: {
      id: number
      name: string
      storage_type: string
      location: string
      town: string
      inventory_count: number
      date_created: string
    }
    created_at: string
    images: string[]
    supplier: {
      id: number
      company_name: string
      company_email: string
    }
  }
  quantity: number
  status: string
  description: string
  user: {
    id: number
    user_name: string
    email: string
  }
  destination: {
    id: number
    name: string
    storage_type: string
    location: string
    town: string
    inventory_count: number
    date_created: string
  }
  created_at: string
}

export interface IPurchase {
  id: number
  quantity: number
  status: string
  description: string
  user: {
    id: number
    user_name: string
    email: string
  }
  created_at: string
}
export interface ISupplierType {
  id: number
  displayname: string
  company_name: string
  company_email: string
  company_number: string
  company_website: string
  contact_person_name: string
  contact_person_number: string
  geographic_scope: string
  bank_name: string
  bank_account_name: string
  bank_account_number: string
  payment_type: string
  created_at: string
}

export interface IClientType {
  id: number
  displayname: string
  company_name: string
  company_email: string
  company_number: string
  company_website: string
  contact_person_name: string
  contact_person_number: string
  geographic_scope: string
  bank_name: string
  bank_account_name: string
  bank_account_number: string
  payment_type: string
  created_at: string
}

export type Action = 'read' | 'write' | 'update' | 'delete'

export type Field =
  | 'asset'
  | 'inventory'
  | 'requisition'
  | 'purchasing'
  | 'invoicing'
  | 'supplier'

export enum REQUEST_STATUS {
  NEW = 'New',
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  CANCELLED = 'Cancelled',
  COMPLETED = 'Completed',
  CLOSED = 'closed',
  RELEASED = 'Released',
  SENT = 'Sent',
  OPEN = 'open',
  PEND = 'pending',
}

export enum ACCOUNT_STATUS {
  PAID = 'Paid',
  PARTIAL = 'Partially Paid',
  NOT_PAID = 'Not Paid',
}

export type ApiError = {
  message: string
  status: number
  data?: {
    detail?: string
    code?: string
    fields?: Record<string, string[]>
  }
}

export interface ImageValidationOptions {
  maxSizeInMB?: number
  allowedTypes?: string[]
}

export interface ValidationError {
  message: string
  file: File
}
