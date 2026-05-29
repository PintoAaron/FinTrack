import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown, Dot } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { QuotationData } from '@/@types/table.types'
import Actions from './Actions'
import { REQUEST_STATUS } from '@/@types/general.types'

export const quotationColumns: ColumnDef<QuotationData>[] = [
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
          QUOTATION REQUEST ID
          <ChevronsUpDown className="ml-2 h-4 w-4" />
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
    cell: ({ row }) => {
      const { status } = row.original
      if (status === REQUEST_STATUS.PEND) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-yellow-600" size={40} />
            <span>Pending</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.SENT) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-primary" size={40} />
            <span>Sent</span>
          </div>
        )
      }

      if (status === REQUEST_STATUS.OPEN) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-blue-600" size={40} />
            <span>Open</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.CLOSED) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-primary" size={40} />
            <span>Closed</span>
          </div>
        )
      } else {
        return (
          <div className="flex items-center gap-2">
            <Dot className="" size={40} />
            <span>{status}</span>
          </div>
        )
      }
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
          DATE CREATED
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
      const { id, status } = row.original

      return (
        <div>
          <Actions
            id={String(id)}
            isClosed={status === REQUEST_STATUS.CLOSED}
          />
        </div>
      )
    },
  },
]
