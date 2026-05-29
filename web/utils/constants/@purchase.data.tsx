import { AssetType } from '@/@types/asset.types'
import {
  FieldViews,
  Option,
  SelectFieldType,
  TextAreaFieldType,
  TextFieldType,
  TextNumberFieldType,
} from '@/@types/components.types'
import { InventoriesTypes } from '@/@types/inventory.types'
import { AddNewPurchaseItemSchemaType } from '@/@types/purchase.types'
import { purchaseOrderItemReceivedSchema } from '@/validation/purchase.schema'
import { z } from 'zod'

export const purchaseNewItemAdditionFormFields = ({
  assets,
  inventories,
}: {
  assets: AssetType[]
  inventories: InventoriesTypes[]
}) => {
  const itemNamesOptions: Option[] = inventories.map((inventory, index) => ({
    id: inventory.inventory_name + index,
    value: String(inventory.id) + '||' + inventory.inventory_name,
    label: inventory.inventory_name,
  }))

  const assetsIdOptions: Option[] = assets.map((asset) => ({
    id: asset.asset_id,
    value: String(asset.id) + '||' + asset.asset_name,
    label: asset.asset_name,
  }))

  return [
    {
      name: 'inventory_name',
      label: '',
      view: FieldViews.select,
      options: itemNamesOptions,
      searchable: true,
      attributes: {
        type: 'text',
        placeholder: 'Select an item',
      },
    } as SelectFieldType<AddNewPurchaseItemSchemaType>,
    {
      name: 'quantity',
      view: FieldViews.text,
      attributes: {
        placeholder: 'eg. 40',
        type: 'number',
      },
    } as TextFieldType<AddNewPurchaseItemSchemaType>,
    {
      name: 'asset_name',
      label: '',
      view: FieldViews.select,
      options: assetsIdOptions,
      searchable: true,
      attributes: {
        type: 'text',
        placeholder: 'Select',
      },
    } as SelectFieldType<AddNewPurchaseItemSchemaType>,
    {
      name: 'technical_specification',
      view: FieldViews.textarea,
    } as TextAreaFieldType<AddNewPurchaseItemSchemaType>,
  ]
}

export const purchaseOrderItemReceivedFormFields = [
  {
    name: 'quantity',
    label: '',
    view: FieldViews.textNumber,
    attributes: {
      type: 'number',
    },
  } as TextNumberFieldType<z.infer<typeof purchaseOrderItemReceivedSchema>>,
]
