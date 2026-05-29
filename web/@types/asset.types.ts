import {
  addNewAssetCategorySchema,
  assetSchema,
} from '@/validation/assets.schema'
import { z } from 'zod'

export interface AssetCategoryData {
  id: number
  categoryCode: string
  categoryName: string
  numberOfUsers: number
  createdDate: string
}
export type AssetType = {
  id: number
  displayname: string
  asset_id: string
  asset_name: string
  description: string
  purchase_date: string
  asset_category: AssetCategoryType
  manufacturer: string
  brand: string
  supplier: {
    id: number
    company_name: string
  }
  asset_user: string
  cost_price: number
  cost_currency: string
  images: { id: number; image_url: string }[]
  created_at: string
}

export type AssetCategoryType = {
  id: number
  asset_category_name: string
  asset_count: number
  created_at: string
}

export interface IAssetReport {
  total_assets: number
  total_new_assets: number
  total_assets_category: number
  total_assets_per_category: Array<{
    asset_category_name: string
    total_assets: number
  }>
}

export type AddNewAssetCategorySchemaType = z.infer<
  typeof addNewAssetCategorySchema
>

export type AddNewAssetFormType = z.infer<typeof assetSchema>

export interface AssetData extends AssetType {}
