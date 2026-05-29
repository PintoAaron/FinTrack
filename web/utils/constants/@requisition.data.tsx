import { AssetType } from '@/@types/asset.types'
import {
  FieldViews,
  Option,
  SelectFieldType,
  TextAreaFieldType,
  TextFieldType,
} from '@/@types/components.types'
import { InventoriesTypes } from '@/@types/inventory.types'
import { AddNewRequisitionItemSchemaType } from '@/@types/requisition.types'

export const requisitionNewItemAdditionFormFields = ({
  assets,
  inventories,
}: {
  assets: AssetType[]
  inventories: InventoriesTypes[]
}) => {
  const assetsIdOptions: Option[] = assets.map((asset) => ({
    id: asset.asset_id,
    value: String(asset.id) + '||' + asset.asset_name,
    label: asset.asset_name,
  }))
  const itemNamesOptions: Option[] = inventories.map((inventory) => ({
    id: inventory.id.toString(),
    value: String(inventory.id) + '||' + inventory.inventory_name,
    label: inventory.inventory_name,
  }))
  return [
    {
      name: 'inventory_id',
      label: '',
      view: FieldViews.select,
      options: itemNamesOptions,
      attributes: {
        type: 'text',
        placeholder: 'Select an item',
      },
      searchable: true,
    } as SelectFieldType<AddNewRequisitionItemSchemaType>,
    {
      name: 'quantity',
      view: FieldViews.text,
      attributes: {
        placeholder: 'eg. 40',
        type: 'number',
      },
    } as TextFieldType<AddNewRequisitionItemSchemaType>,
    {
      name: 'asset_id',
      label: '',
      view: FieldViews.select,
      options: assetsIdOptions,
      attributes: {
        type: 'text',
        placeholder: 'Select',
      },
      searchable: true,
    } as SelectFieldType<AddNewRequisitionItemSchemaType>,
    {
      name: 'technical_specification',
      view: FieldViews.textarea,
    } as TextAreaFieldType<AddNewRequisitionItemSchemaType>,
  ]
}
