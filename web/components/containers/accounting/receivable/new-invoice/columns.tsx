'use client'
import { ReceivableInvoiceData } from '@/@types/table.types'
import { ColumnDef } from '@tanstack/react-table'

export const receivableInvoiceColumns: ColumnDef<ReceivableInvoiceData>[] = [
  {
    accessorKey: 'name',
    header: 'ITEM NAME/SPECIFICATION',
  },
  {
    accessorKey: 'quantity',
    header: 'QUANTITY',
  },
  {
    accessorKey: 'unit_price',
    header: 'UNIT PRICE (GHS)',
    cell: ({ row }) => {
      return new Intl.NumberFormat('en-GH', {
        minimumFractionDigits: 2,
      }).format(row.original.unit_price)
    },
  },
  {
    accessorKey: 'amount',
    header: 'AMOUNT (GHS)',
    cell: ({ row }) => {
      return new Intl.NumberFormat('en-GH', {
        minimumFractionDigits: 2,
      }).format(row.original.amount)
    },
  },
]
