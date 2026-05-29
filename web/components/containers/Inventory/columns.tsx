'use client'
import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown, Eye } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import EditInventory from './edit-inventory-btn'
import DeleteInventory from './DeleteInventory'
import { UseCurrentUserPermissions } from '@/hooks/use-current-user-permissions'
import { checkPermission } from '@/utils/util'
import Link from 'next/link'
import { InventoryData } from '@/@types/inventory.types'

export const inventoryColumns: ColumnDef<InventoryData>[] = [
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
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
  },
  {
    accessorKey: 'displayname',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          STOCK CODE
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'part_number',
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
  },
  {
    accessorKey: 'inventory_name',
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
  },
  {
    accessorKey: 'inventory_category.inventory_category_name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          CATEGORY
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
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
          IN STOCK
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'unit',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          UNIT
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'min_level',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          MIN LEVEL
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'max_level',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          MAX LEVEL
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'created_at',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          LAST PURCHASE DATE
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { created_at } = row.original
      return (
        <span className="">{format(new Date(created_at), 'dd/MM/yyyy')}</span>
      )
    },
  },
  {
    accessorKey: 'actions',
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const data = row.original
      return <Actions rowData={data} />
    },
  },
]

const Actions = ({ rowData }: { rowData: InventoryData }) => {
  const permissions = UseCurrentUserPermissions()
  const isTrue = checkPermission(permissions, 'inventory', 'write')

  return (
    <div>
      {isTrue ? (
        <div className="flex items-center gap-2 text-center">
          <Link
            href={{
              pathname: `/inventory/${rowData.id}/view`,

              query: { data: JSON.stringify(rowData) },
            }}
          >
            <Eye height="17px" width="17px" className="cursor-pointer" />
          </Link>
          <EditInventory rowData={rowData} />
          <DeleteInventory
            inventoryName={rowData.inventory_name}
            id={rowData.id}
          />
        </div>
      ) : null}
    </div>
  )
}
