import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown, Dot } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { ReceivableData } from '@/@types/table.types'
import Actions from './Actions'
import { ACCOUNT_STATUS } from '@/@types/general.types'

export const receivableColumns: ColumnDef<ReceivableData>[] = [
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
          Invoice ID
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'supplier',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Client
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { client } = row.original
      return <span className="capitalize">{client.company_name}</span>
    },
  },
  {
    accessorKey: 'bank_name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Bank Name
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { client } = row.original
      return <span className="capitalize">{client.bank_name}</span>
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
          Status
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { status } = row.original
      if (status === ACCOUNT_STATUS.PARTIAL) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-cyan-600" size={40} />
            <span>Partial Payment</span>
          </div>
        )
      }
      if (status === ACCOUNT_STATUS.PAID) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-lime-600" size={40} />
            <span>Paid</span>
          </div>
        )
      }
      if (status === ACCOUNT_STATUS.NOT_PAID) {
        return (
          <div className="flex items-center gap-2">
            <Dot className="text-red-500" size={40} />
            <span>Not Paid</span>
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
    accessorKey: 'total_amount',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Total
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
          className="flex items-center gap-2 uppercase text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Invoice Dated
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
