import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import EditInventoryCategory from './EditInventoryCategory'
import DeleteInventoryCat from './DeleteInventoryCat'
import { UseCurrentUserPermissions } from '@/hooks/use-current-user-permissions'
import { checkPermission } from '@/utils/util'
import { InventoryCategoryData } from '@/@types/inventory.types'

export const inventoryCategoryColumns: ColumnDef<
  InventoryCategoryData,
  unknown
>[] = [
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
    accessorKey: 'categoryCode',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          CATEGORY CODE
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'categoryName',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          CATEGORY NAME
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { categoryName } = row.original
      return <div className="capitalize">{categoryName}</div>
    },
  },
  {
    accessorKey: 'numberOfCat',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          NUMBER OF INVENTORY ADDED
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'createdDate',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          CREATED DATE
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { createdDate } = row.original
      return (
        <span className="">{format(new Date(createdDate), 'dd/MM/yyyy')}</span>
      )
    },
  },
  {
    accessorKey: 'actions',
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const { id, categoryName } = row.original
      ;<Actions categoryName={categoryName} id={id} />
    },
  },
]

import React from 'react'

const Actions = ({
  id,
  categoryName,
}: {
  id: number
  categoryName: string
}) => {
  const permissions = UseCurrentUserPermissions()
  const isTrue = checkPermission(permissions, 'inventory', 'write')
  return (
    <div>
      {isTrue ? (
        <div className="flex items-center gap-2 text-center">
          <EditInventoryCategory categoryName={categoryName} id={id} />
          <DeleteInventoryCat categoryName={categoryName} id={id} />
        </div>
      ) : null}
    </div>
  )
}

export default Actions
