import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown, Dot } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { RequisitionData } from '@/@types/table.types'
import Actions from './Actions'
import { REQUEST_STATUS } from '@/@types/general.types'

export const requisitionColumns: ColumnDef<RequisitionData>[] = [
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
          className="flex items-center gap-2 text-start uppercase cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Request Id
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'user_name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          REQUESTOR
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { user_name } = row.original
      return <span className="capitalize">{user_name}</span>
    },
  },
  {
    accessorKey: 'description',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Description
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'destination',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Destination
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
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Request Status
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { status } = row.original
      if (status === REQUEST_STATUS.PENDING) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-yellow-600" size={40} />
            <span>Pending</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.APPROVED) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-lime-600" size={40} />
            <span>Approved</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.CLOSED) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-cyan-600" size={40} />
            <span>Closed</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.REJECTED) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-red-500" size={40} />
            <span>Rejected</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.CANCELLED) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-red-900" size={40} />
            <span>Cancelled</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.NEW) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-blue-600" size={40} />
            <span>New</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.COMPLETED) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-primary" size={40} />
            <span>Completed</span>
          </div>
        )
      }
      if (status === REQUEST_STATUS.RELEASED) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-violet-700" size={40} />
            <span>Released</span>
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
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Purchase Date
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
    header: 'ACTIONS',
    cell: ({ row }) => {
      const { id } = row.original

      return (
        <div>
          <Actions id={String(id)} />
        </div>
      )
    },
  },
]
