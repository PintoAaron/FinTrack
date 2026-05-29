import { z } from 'zod'
import { REQUEST_STATUS } from './general.types'
import { addNewItemSchema } from '@/validation/requisition.schema'

export type AddNewRequisitionItemSchemaType = z.infer<typeof addNewItemSchema>

export interface ICreateRequisition {
  items: {
    inventory_id: number
    quantity: number
    asset_id: number
    technical_specification: string
  }[]
  description: string
  destination_id: number
  status: REQUEST_STATUS
}

export interface IUpdateRequisition {
  items: {
    inventory_id: number
    quantity: number
    asset_id: number
    technical_specification: string
  }[]
  description: string
  destination_id: number
  status: REQUEST_STATUS
  comment: string
}

export type ReturnItems = {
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
}
export interface IReturns {
  id: number
  displayname: string
  items: ReturnItems[]
  source: {
    id: number
    name: string
    storage_type: string
    location: string
    town: string
    inventory_count: number
    date_created: string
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
  description: string
  comment: string
  user: {
    id: number
    user_name: string
    email: string
  }
  status: string
  created_at: string
}

export type RequisitionItems = {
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

export type ViewRequisitionType = {
  id: number
  displayname: string
  items: RequisitionItems[]
  status: string
  description: string
  has_returns: boolean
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
  consumption_sheet: ConsumptionGroup[]
  comment: string
}

type ConsumptionItem = {
  id: number
  inventory: {
    id: number
    inventory_name: string
    part_number: string
  }
  quantity: number
  quantity_used: number
}

export type ConsumptionGroup = {
  id: number
  items: ConsumptionItem[]
  created_at: string
}

export type ConsumptionPayload = {
  items: IItem[]
}

export interface IItem {
  id?: number
  inventory_id: number
  quantity: number
  quantity_used: number
}

export interface IRequisition {
  id: number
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
