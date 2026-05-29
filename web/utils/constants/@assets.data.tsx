import {
  AddNewAssetCategorySchemaType,
  AssetCategoryType,
} from '@/@types/asset.types'
import {
  FieldViews,
  Option,
  SelectFieldType,
  SimpleDateFieldType,
  TextAreaFieldType,
  TextFieldType,
} from '@/@types/components.types'
import { BasicDetailType, PurchaseInfoType } from '@/@types/general.types'
import { SupplierData } from '@/@types/table.types'

export const addNewAssetCategoryFormFields = [
  {
    name: 'asset_category_name',
    label: 'Category name',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: 'Enter asset category name',
    },
  } as TextFieldType<AddNewAssetCategorySchemaType>,
]

export const PurchaseInfoSectionFields = ({
  suppliers,
}: {
  suppliers: SupplierData[]
}) => {
  const options: Option[] = suppliers.map((supply) => ({
    id: String(supply.id),
    value: String(supply.id),
    label: supply.company_name.toUpperCase(),
  }))
  return [
    {
      name: 'supplier_id',
      label: 'Supplier',
      view: FieldViews.select,
      options,
      searchable: true,
      attributes: {
        placeholder: 'Select supplier',
      },
    } as SelectFieldType<PurchaseInfoType>,
    {
      name: 'cost_currency',
      label: 'Cost currency',
      view: FieldViews.select,
      options: [
        {
          id: '1',
          value: 'GHC',
          label: 'GHC',
        },
        {
          id: '2',
          value: 'USD',
          label: 'USD',
        },
      ],
      attributes: {
        type: 'text',
        placeholder: 'Enter cost currency',
      },
    } as SelectFieldType<PurchaseInfoType>,
    {
      name: 'cost_price',
      label: 'Cost price',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter cost price',
      },
    } as TextFieldType<PurchaseInfoType>,
    {
      name: 'purchase_date',
      label: 'Purchase date',
      view: FieldViews.simpleDate,
      attributes: {
        placeholder: 'Select purchase date',
      },
    } as SimpleDateFieldType<PurchaseInfoType>,
  ]
}

export const BasicDetailsFormFields = ({
  assetCategories,
}: {
  assetCategories: AssetCategoryType[]
}) => {
  const options: Option[] = assetCategories.map((category) => ({
    id: String(category.id),
    value: String(category.id),
    label: category.asset_category_name.toUpperCase(),
  }))

  return [
    {
      name: 'asset_cat_id',
      label: 'Category ID',
      view: FieldViews.select,
      options,
      attributes: {
        placeholder: 'Select category',
      },
    } as SelectFieldType<BasicDetailType>,
    {
      name: 'asset_id',
      label: 'Asset ID',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter asset ID',
      },
    } as TextFieldType<BasicDetailType>,
    {
      name: 'asset_name',
      label: 'Asset name',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter asset name',
      },
    } as TextFieldType<BasicDetailType>,
    {
      name: 'asset_user',
      label: 'Asset user',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter asset user',
      },
    } as TextFieldType<BasicDetailType>,
    {
      name: 'manufacturer',
      label: 'Manufacturer',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter manufacturer',
      },
    } as TextFieldType<BasicDetailType>,
    {
      name: 'brand',
      label: 'Brand',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter brand',
      },
    } as TextFieldType<BasicDetailType>,
    {
      name: 'description',
      label: 'Description',
      view: FieldViews.textarea,
      attributes: {
        placeholder: 'Enter description',
      },
    } as TextAreaFieldType<BasicDetailType>,
  ]
}
