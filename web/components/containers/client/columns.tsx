'use client'
import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown, Eye } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { ClientData } from '@/@types/table.types'
import EditClient from './edit-client-btn'
import DeleteClient from './DeleteClient'
import Link from 'next/link'
import { checkPermission } from '@/utils/util'
import { UseCurrentUserPermissions } from '@/hooks/use-current-user-permissions'

export const clientColumn: ColumnDef<ClientData, unknown>[] = [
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
          CLIENT ID
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'company_name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          COMPANY NAME
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { company_name } = row.original
      return <div className="capitalize">{company_name}</div>
    },
  },
  {
    accessorKey: 'company_email',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          COMPANY EMAIL ADDRESS
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'company_number',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          COMPANY PHONE NUMBER
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'contact_person_name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          CONTACT PERSON
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { contact_person_name } = row.original
      return <div className="capitalize">{contact_person_name}</div>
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
          ONBOARDING DATE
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
      const rowData = row.original
      const permissions = UseCurrentUserPermissions()
      const isAllowed = checkPermission(permissions, 'supplier', 'write')

      return (
        <div>
          {isAllowed ? (
            <div className="flex items-center gap-2 text-center">
              <Link
                href={{
                  pathname: `/client/${rowData.id}`,
                  query: { data: JSON.stringify(rowData) },
                }}
              >
                <Eye height="17px" width="17px" className="cursor-pointer" />
              </Link>
              <EditClient rowData={rowData} />
              <DeleteClient rowData={rowData} />
            </div>
          ) : null}
        </div>
      )
    },
  },
]
