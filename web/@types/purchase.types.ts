import { z } from 'zod'
import { REQUEST_STATUS } from './general.types'
import { addNewPurchaseItemSchema } from '@/validation/purchase.schema'

export type AddNewPurchaseItemSchemaType = z.infer<
  typeof addNewPurchaseItemSchema
>

// PurchaseRequestIn
export interface IPurchaseRequestIn {
  description: string | null
  items: IPurchaseRequestItemIn[]
  status: REQUEST_STATUS
}

// PurchaseRequestItemIn
export interface IPurchaseRequestItemIn {
  inventory_id: number
  quantity: number
  asset_id: number
  technical_specification: string | null
}

// PurchaseRequestItemOut
export interface IPurchaseRequestItemOut {
  id: number
  inventory: {
    id: number
    quantity: number
  }
  asset: {
    id: number
  }
  technical_specification: string | null
  quotation_sent: boolean | null
  approved: boolean | null
  approved_by: {
    id: number
  } | null
}

// PurchaseRequestOut
export interface PurchaseRequestOut {
  id: number
  user: {
    id: number
  }
  description: string | null
  status: REQUEST_STATUS
  created_at: string
  items: IPurchaseRequestItemOut[]
}

// ReportPurchaseRequestOut
export interface ReportPurchaseRequestOut {
  total_purchase_requests: number
  pending_purchase_requests: number
  approved_purchase_requests: number
  rejected_purchase_requests: number
  completed_purchase_requests: number
  new_purchase_requests: number
  closed_purchase_requests: number
  quotations_received: number
}

// UpdatePurchaseRequest
export interface UpdatePurchaseRequest {
  description: string | null
  items: UpdatePurchaseRequestItem[]
}

// UpdatePurchaseRequestItem
export interface UpdatePurchaseRequestItem {}

// QuotationIn
export interface QuotationIn {
  purchase_request_id: number
  items: QuotationItem[]
}

// QuotationItem
export interface QuotationItem {
  id: number
  created_at: string
  items: {
    inventory: {
      inventory_name: string
      part_number: string
    }
    quantity: number
  }[]
}

// QuotationItemOut
export interface QuotationItemOut {
  id: number
  inventory: {
    id: number
    inventory_name: string
    part_number: string | null
    quantity: number
  }
  quantity: number
}

// QuotationOut
export interface QuotationOut {
  id: number
  purchase_request_id: number
  supplier: {
    id: number
    company_name: string
    company_email: string
    company_number: string | null
  }
  tax: number | null
  total_amount: number | null
  shipping_method: string | null
  shipping_terms: string | null
  delivery_date: string | null
  comments: string | null
  created_at: string
  items: QuotationItemOut[]
}

export interface IPurchaseOrder {
  id: number
  displayname: string
  purchase_request_id: number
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
  status: string
  items: IPurchaseOrderItems[]
}

export interface IPurchaseOrderItems {
  id: number
  inventory: {
    id: number
    inventory_name: string
    part_number: string
    quantity: number
  }
  quantity: number
  quantity_received: number
  unitPrice: number
  amount: number
  status: string
}

export interface ViewPurchaseItems {
  inventory: {
    id: number
    inventory_name: string
    part_number: string
  }
  quantity: number
  asset: {
    id: number
    asset_id: string
    asset_name: string
  }
  technical_specification: string
  activity: string
}

export type ViewPurchaseType = {
  id: number
  items: ViewPurchaseItems[]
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
  consumption_analysis: string
  quotations?: {
    id: number
    created_at: string
    items: {
      inventory: {
        id: number
        inventory_name: string
        part_number: string
        quantity: number
      }
      quantity: number
      asset: {
        id: number
        asset_id: string
        asset_name: string
      }
      technical_specification: string
    }[]
  }[]
}
