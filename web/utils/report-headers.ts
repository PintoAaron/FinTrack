import { AssetType } from '@/@types/asset.types'
import {
  formatDate,
  formatCurrency,
  formatNestedValue,
} from './report-mappings'
import { InventoriesTypes } from '@/@types/inventory.types'
import { IRequisition } from '@/@types/general.types'

export type HeaderConfig = {
  key: string
  label: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formatter?: (value: any, row?: any) => string
}

export const assetHeaders: HeaderConfig[] = [
  {
    key: 'asset_id',
    label: 'Asset ID',
  },
  {
    key: 'asset_name',
    label: 'Asset Name',
  },
  {
    key: 'asset_category.asset_category_name',
    label: 'Category',
    formatter: (value, row) =>
      formatNestedValue(row, 'asset_category.asset_category_name') || '-',
  },
  {
    key: 'description',
    label: 'Description',
  },
  {
    key: 'purchase_date',
    label: 'Purchase Date',
    formatter: (value) => formatDate(value),
  },
  {
    key: 'manufacturer',
    label: 'Manufacturer',
  },
  {
    key: 'brand',
    label: 'Brand',
  },
  {
    key: 'cost_price',
    label: 'Cost Price',
    formatter: (value, row: AssetType) =>
      formatCurrency(value, row.cost_currency),
  },
  {
    key: 'supplier.company_name',
    label: 'Supplier',
    formatter: (value, row) =>
      formatNestedValue(row, 'supplier.company_name') || '-',
  },
  {
    key: 'asset_user',
    label: 'Asset User',
  },
  {
    key: 'created_at',
    label: 'Created At',
    formatter: (value) => formatDate(value),
  },
]

export const inventoryHeaders: HeaderConfig[] = [
  {
    key: 'inventory_name',
    label: 'Item Name',
  },
  {
    key: 'part_number',
    label: 'Part Number',
  },
  {
    key: 'inventory_category.inventory_category_name',
    label: 'Category',
    formatter: (value, row) =>
      formatNestedValue(row, 'inventory_category.inventory_category_name') ||
      '-',
  },
  {
    key: 'quantity',
    label: 'Quantity',
    formatter: (value, row: InventoriesTypes) => `${value} ${row.unit}`,
  },
  {
    key: 'min_level',
    label: 'Min Level',
  },
  {
    key: 'max_level',
    label: 'Max Level',
  },
  {
    key: 'description',
    label: 'Description',
  },
  {
    key: 'dimensions',
    label: 'Dimensions',
    formatter: (value, row: InventoriesTypes) =>
      value ? `${value} ${row.dimensions_unit}` : '-',
  },
  {
    key: 'weight',
    label: 'Weight',
    formatter: (value, row: InventoriesTypes) =>
      value ? `${value} ${row.weight_unit}` : '-',
  },
  {
    key: 'brand',
    label: 'Brand',
  },
  {
    key: 'cost_price',
    label: 'Cost Price',
    formatter: (value, row: InventoriesTypes) =>
      formatCurrency(value, row.cost_currency),
  },
  {
    key: 'location.name',
    label: 'Location',
    formatter: (value, row) => formatNestedValue(row, 'location.name') || '-',
  },
  {
    key: 'supplier.company_name',
    label: 'Supplier',
    formatter: (value, row) =>
      formatNestedValue(row, 'supplier.company_name') || '-',
  },
]

export const supplierHeaders: HeaderConfig[] = [
  {
    key: 'company_name',
    label: 'Company Name',
  },
  {
    key: 'company_email',
    label: 'Email',
  },
  {
    key: 'company_number',
    label: 'Contact Number',
  },
  {
    key: 'company_website',
    label: 'Website',
  },
  {
    key: 'contact_person_name',
    label: 'Contact Person',
  },
  {
    key: 'contact_person_number',
    label: 'Contact Person Number',
  },
  {
    key: 'geographic_scope',
    label: 'Geographic Scope',
  },
  {
    key: 'bank_name',
    label: 'Bank Name',
  },
  {
    key: 'bank_account_name',
    label: 'Account Name',
  },
  {
    key: 'bank_account_number',
    label: 'Account Number',
  },
  {
    key: 'payment_type',
    label: 'Payment Type',
  },
  {
    key: 'created_at',
    label: 'Created At',
    formatter: (value) => formatDate(value),
  },
]

export const clientHeaders: HeaderConfig[] = [
  {
    key: 'company_name',
    label: 'Company Name',
  },
  {
    key: 'company_email',
    label: 'Email',
  },
  {
    key: 'company_number',
    label: 'Contact Number',
  },
  {
    key: 'company_website',
    label: 'Website',
  },
  {
    key: 'contact_person_name',
    label: 'Contact Person',
  },
  {
    key: 'contact_person_number',
    label: 'Contact Person Number',
  },
  {
    key: 'geographic_scope',
    label: 'Geographic Scope',
  },
  {
    key: 'bank_name',
    label: 'Bank Name',
  },
  {
    key: 'bank_account_name',
    label: 'Account Name',
  },
  {
    key: 'bank_account_number',
    label: 'Account Number',
  },
  {
    key: 'created_at',
    label: 'Created At',
    formatter: (value) => formatDate(value),
  },
]

export const storageHeaders: HeaderConfig[] = [
  {
    key: 'name',
    label: 'Storage Name',
  },
  {
    key: 'storage_type',
    label: 'Storage Type',
  },
  {
    key: 'location',
    label: 'Location',
  },
  {
    key: 'town',
    label: 'Town',
  },
  {
    key: 'inventory_count',
    label: 'Inventory Count',
  },
  {
    key: 'date_created',
    label: 'Created At',
    formatter: (value) => formatDate(value),
  },
]

export const requisitionHeaders: HeaderConfig[] = [
  {
    key: 'displayname',
    label: 'Request ID',
  },
  {
    key: 'description',
    label: 'Description',
  },
  {
    key: 'destination',
    label: 'Destination',
    formatter: (value) => value || '-',
  },
  {
    key: 'status',
    label: 'Request Status',
  },
  {
    key: 'user_name',
    label: 'Requestor',
    formatter: (value) => value || '-', // Already a string
  },
  {
    key: 'created_at',
    label: 'Purchase Date',
    formatter: (value) => formatDate(value),
  },
]

export const accountingHeaders: HeaderConfig[] = [
  {
    key: 'displayname',
    label: 'Invoice ID',
  },
  {
    key: 'summary',
    label: 'Summary',
  },
  {
    key: 'total_amount',
    label: 'Total Amount',
    formatter: (value, row) => formatCurrency(value, row.currency || 'GHS'),
  },
  {
    key: 'tax',
    label: 'Tax (%)',
  },
  {
    key: 'status',
    label: 'Payment Status',
  },
  {
    key: 'amount_paid',
    label: 'Amount Paid',
    formatter: (value, row) => formatCurrency(value, row.currency || 'GHS'),
  },
  {
    key: 'created_at',
    label: 'Created At',
    formatter: (value) => formatDate(value),
  },
]

export function getHeadersForModel(
  modelName:
    | 'Asset'
    | 'Inventory'
    | 'Supplier'
    | 'Client'
    | 'Receivable'
    | 'Storage'
    | 'Requisition'
    | 'Accounting'
): HeaderConfig[] {
  switch (modelName) {
    case 'Asset':
      return assetHeaders
    case 'Inventory':
      return inventoryHeaders
    case 'Supplier':
      return supplierHeaders
    case 'Storage':
      return storageHeaders
    case 'Requisition':
      return requisitionHeaders
    case 'Accounting':
      return accountingHeaders
    case 'Client':
      return clientHeaders
    default:
      return []
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractValueFromPath(obj: any, path: string): any {
  return path.split('.').reduce((acc, part) => acc?.[part], obj)
}
