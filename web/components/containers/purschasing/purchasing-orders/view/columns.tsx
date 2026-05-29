import { IPurchaseOrderItems } from '@/@types/purchase.types'
import { Checkbox } from '@/components/ui/checkbox'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown } from 'lucide-react'

export const purchaseOrderViewColumns: ColumnDef<IPurchaseOrderItems>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          (table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')) as boolean
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => {
      return (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      )
    },
  },
  {
    accessorKey: 'inventory.inventory_name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          ITEM NAME
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { inventory } = row.original
      return <div className="capitalize">{inventory.inventory_name}</div>
    },
  },
  {
    accessorKey: 'inventory.part_number',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          PART NUMBER
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { inventory } = row.original
      return <div className="capitalize">{inventory.part_number}</div>
    },
  },
  {
    accessorKey: 'quantity',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          QUANTITY
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { quantity, quantity_received } = row.original
      return (
        <div className="capitalize">
          {quantity_received}/{quantity}
        </div>
      )
    },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          STATUS
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
]

export const purchaseOrderShippingColumns: ColumnDef<{
  shipping_method: string
  shipping_terms: string
  delivery_date: string
}>[] = [
  {
    accessorKey: 'shipping_method',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          SHIPPING METHOD
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { shipping_method } = row.original
      return <div className="capitalize">{shipping_method}</div>
    },
  },
  {
    accessorKey: 'shipping_terms',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          SHIPPING TERMS
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { shipping_terms } = row.original
      return <div className="capitalize">{shipping_terms}</div>
    },
  },
  {
    accessorKey: 'delivery_date',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          DELIVERY DATE
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { delivery_date } = row.original
      return (
        <span className="">
          {format(new Date(delivery_date), 'dd/MM/yyyy')}
        </span>
      )
    },
  },
]
