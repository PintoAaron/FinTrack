import {
  FieldViews,
  Option,
  SelectFieldType,
  TextAreaFieldType,
  TextFieldType,
  TextNumberFieldType,
} from '@/@types/components.types'
import {
  LocationType,
  StorageType,
  ISupplierType,
} from '@/@types/general.types'
import {
  InventoryBasicType,
  InventoryCategoryType,
  NewInventoryCategorySchemaType,
} from '@/@types/inventory.types'

export const NewInvetoryCategoryFormFields = [
  {
    name: 'inventory_category_name',
    label: 'Inventory Category',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: 'Enter Inventory Category name',
    },
  } as TextFieldType<NewInventoryCategorySchemaType>,
]

export const BasicInfoSectionFields = ({
  inventoryCategories,
  suppliers,
}: {
  inventoryCategories: InventoryCategoryType[]
  suppliers: ISupplierType[]
}) => {
  const sup: Option[] = suppliers.map((supply) => ({
    id: String(supply.id),
    value: supply.id as unknown as string,
    label: supply.company_name.toUpperCase(),
  }))

  const inv: Option[] = inventoryCategories.map((item) => ({
    id: String(item.id),
    value: item.id as unknown as string,
    label: item.inventory_category_name.toUpperCase(),
  }))

  return [
    {
      name: 'inventory_cat_id',
      label: 'Inventory Category',
      view: FieldViews.select,
      options: inv,
      attributes: {
        placeholder: 'Select Category',
      },
    } as SelectFieldType<InventoryBasicType>,
    {
      name: 'inventory_name',
      label: 'Inventory Name',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'e.g. Hard Hat',
      },
    } as TextFieldType<InventoryBasicType>,
    {
      name: 'unit',
      label: 'Unit',
      view: FieldViews.select,
      options: [
        {
          id: '1',
          value: 'Joints',
          label: 'Joints',
        },
        {
          id: '2',
          value: 'Units',
          label: 'Units',
        },
        {
          id: '3',
          value: 'Pieces',
          label: 'Pieces',
        },
        {
          id: '3',
          value: 'Litres',
          label: 'Litres',
        },
      ],
      attributes: {
        type: 'text',
        placeholder: 'Select Unit',
      },
    } as SelectFieldType<InventoryBasicType>,
    {
      name: 'part_number',
      label: 'Part Number',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'e.g. PXXXX',
      },
    } as TextFieldType<InventoryBasicType>,
    {
      name: 'dimensions',
      label: 'Dimensions',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Length x Width x Height',
      },
    } as TextFieldType<InventoryBasicType>,
    {
      name: 'dimension_unit',
      label: 'Unit',
      view: FieldViews.select,
      options: [
        {
          id: '1',
          value: 'cm',
          label: 'cm',
        },
        {
          id: '2',
          value: 'in',
          label: 'in',
        },
      ],
      attributes: {
        type: 'text',
        placeholder: 'Select Unit',
      },
    } as SelectFieldType<InventoryBasicType>,
    {
      name: 'weight',
      label: 'Weight - Optional',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Weight',
      },
    } as TextFieldType<InventoryBasicType>,
    {
      name: 'weight_unit',
      label: 'Unit',
      view: FieldViews.select,
      options: [
        {
          id: '1',
          value: 'kg',
          label: 'kg',
        },
        {
          id: '2',
          value: 'lb',
          label: 'lb',
        },
      ],
      attributes: {
        type: 'text',
        placeholder: 'Select Unit',
      },
    } as SelectFieldType<InventoryBasicType>,
    {
      name: 'supplier_id',
      label: 'Supplier',
      view: FieldViews.select,
      options: sup,
      attributes: {
        placeholder: 'Select supplier',
      },
    } as SelectFieldType<InventoryBasicType>,
    {
      name: 'brand',
      label: 'Brand',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Brand',
      },
    } as TextFieldType<InventoryBasicType>,
    {
      name: 'description',
      label: 'Description',
      view: FieldViews.textarea,
      attributes: {
        placeholder: 'Enter description',
      },
    } as TextAreaFieldType<InventoryBasicType>,
  ]
}

export const LocationSectionFields = ({
  storage,
}: {
  storage: StorageType[]
}) => {
  const sto: Option[] = storage.map((item) => ({
    id: String(item.id),
    value: item.id as unknown as string,
    label: item.name,
  }))

  return [
    {
      name: 'cost_price',
      label: 'Cost price',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter cost price',
      },
    } as TextFieldType<LocationType>,

    {
      name: 'cost_currency',
      label: 'Currency',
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
        placeholder: 'Select Currency',
      },
    } as SelectFieldType<LocationType>,

    {
      name: 'location_id',
      label: 'Location',
      view: FieldViews.select,
      options: sto,
      attributes: {
        placeholder: 'Select Location',
      },
    } as SelectFieldType<LocationType>,

    {
      name: 'quantity',
      label: 'Quantity',
      view: FieldViews.textNumber,
      attributes: {
        type: 'text',
        placeholder: 'Quantity In Stock',
      },
    } as TextNumberFieldType<LocationType>,

    {
      name: 'min_level',
      label: 'Minimum Level',
      view: FieldViews.textNumber,
      attributes: {
        type: 'text',
        placeholder: 'Minimum Level',
      },
    } as TextNumberFieldType<LocationType>,

    {
      name: 'max_level',
      label: 'Maximum Level',
      view: FieldViews.textNumber,
      attributes: {
        type: 'text',
        placeholder: 'Maximum Level',
      },
    } as TextNumberFieldType<LocationType>,
  ]
}
