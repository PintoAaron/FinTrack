'use client'
import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown, Eye } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import EditAsset from './edit-asset-btn'
import DeleteAsset from './DeleteAsset'
import { UseCurrentUserPermissions } from '@/hooks/use-current-user-permissions'
import { checkPermission } from '@/utils/util'
import Link from 'next/link'
import { AssetData } from '@/@types/asset.types'

export const assetColumns: ColumnDef<AssetData>[] = [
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
          Asset Code
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'asset_id',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Asset Id
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },
  {
    accessorKey: 'asset_name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Asset Name
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { asset_name } = row.original
      return <div className="capitalize">{asset_name}</div>
    },
  },
  {
    accessorKey: 'asset_category.asset_category_name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Category
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { asset_category } = row.original
      return (
        <div className="capitalize">{asset_category.asset_category_name}</div>
      )
    },
  },
  {
    accessorKey: 'purchase_date',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Purchase Date
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { purchase_date } = row.original
      return (
        <span className="">
          {format(new Date(purchase_date), 'dd/MM/yyyy')}
        </span>
      )
    },
  },
  {
    accessorKey: 'actions',
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const rowData = row.original
      return <Actions rowData={rowData} />
    },
  },
]

const Actions = ({ rowData }: { rowData: AssetData }) => {
  const permission = UseCurrentUserPermissions() ?? []
  const isTrue = checkPermission(permission, 'asset', 'write')

  return (
    <div>
      {isTrue ? (
        <div className="flex items-center gap-2 text-center">
          <Link
            href={{
              pathname: `/assets/${rowData.id}/view`,
              query: { data: JSON.stringify(rowData) },
            }}
          >
            <Eye height="17px" width="17px" className="cursor-pointer" />
          </Link>
          <EditAsset rowData={rowData} />
          <DeleteAsset assetName={rowData.asset_name} id={rowData.id} />
        </div>
      ) : null}
    </div>
  )
}
