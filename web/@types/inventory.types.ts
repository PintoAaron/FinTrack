import {
  addNewInventoryCategorySchema,
  inventoryBasicSchema,
  inventorySchema,
} from '@/validation/inventory.schema'
import { z } from 'zod'

export type InventoryCategoryType = {
  id: number
  inventory_category_name: string
  inventory_count: number
  created_at: string
}

export type InventoriesOutTypes = {
  id: number
  inventory_name: string
  quantity: number
  description: string
  unit: 'Joints' | 'Units' | 'Pieces' | 'Litres'
  part_number: string
  dimensions: string
  dimensions_unit: 'cm' | 'in'
  inventory_category: InventoryCategoryType
  weight: string
  weight_unit: 'kg' | 'lb'
  brand: string
  cost_price: number
  cost_currency: 'GHC' | 'USD'
  max_level: number
  min_level: number
  location: string
  created_at: string
  images: [
    {
      id: number
      image_url: string
    },
  ]
  supplier: {
    id: number
    company_name: string
    company_email: string
  }
}

export type InventoriesTypes = {
  id: number
  displayname: string
  inventory_name: string
  quantity: number
  description: string
  unit: 'Joints' | 'Units' | 'Pieces' | 'Litres'
  part_number: string
  dimensions: string
  dimensions_unit: 'cm' | 'in'
  inventory_category: InventoryCategoryType
  weight: string
  weight_unit: 'kg' | 'lb'
  brand: string
  cost_price: number
  cost_currency: 'GHC' | 'USD'
  max_level: number
  min_level: number
  location: {
    id: string
    name: string
    storage_type: string
    location: string
    town: string
    inventory_count: number
    date_created: string
  }
  created_at: string
  images: {
    id: number
    image_url: string
  }[]
  supplier: {
    id: number
    company_name: string
    company_email: string
  }
}

export interface InventoryData extends InventoriesTypes {}

export interface InventoryCategoryData {
  id: number
  categoryCode: string
  categoryName: string
  numberOfCat: number
  createdDate: string
}

export type NewInventoryCategorySchemaType = z.infer<
  typeof addNewInventoryCategorySchema
>

export type NewInventoryType = z.infer<typeof inventorySchema>

export type InventoryBasicType = z.infer<typeof inventoryBasicSchema>

export interface IInventoryReport {
  total_inventory: number
  low_stock_inventory: number
  total_inventory_category: number
  total_requested_inventory: number
  most_requested_inventory: [
    {
      inventory_id: number
      inventory_name: string
      total_quantity: number
    },
  ]
}
