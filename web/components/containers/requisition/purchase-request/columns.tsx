'use client'
import { PurchaseNewRequestData } from '@/@types/table.types'
import { ColumnDef } from '@tanstack/react-table'

export const purchasingNewPurchaseColumns: ColumnDef<PurchaseNewRequestData>[] =
  [
    {
      id: 'inventory_id',
      accessorKey: 'inventory_name',
      header: 'ITEM NAME OR PART NUMBER',
    },
    {
      accessorKey: 'quantity',
      header: 'REQUESTED QUANTITY',
    },
    {
      accessorKey: 'asset_name',
      header: 'ASSET',
    },
    {
      accessorKey: 'technical_specification',
      header: 'Technical Specifications',
    },
  ]
