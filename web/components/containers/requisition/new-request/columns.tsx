'use client'
import { RequisitionNewRequestData } from '@/@types/table.types'
import { ColumnDef } from '@tanstack/react-table'

export const requistionNewRequestColumns: ColumnDef<RequisitionNewRequestData>[] =
  [
    {
      id: 'inventory_id',
      accessorKey: 'inventory_id',
      header: 'ITEM NAME or PART NUMBER',
    },
    {
      accessorKey: 'quantity',
      header: 'REQUESTED QUANTITY',
    },
    {
      accessorKey: 'asset_id',
      header: 'ASSET ID',
    },
    {
      accessorKey: 'technical_specification',
      header: 'Technical Specifications',
    },
    // {
    //   accessorKey: 'actions',
    //   id: 'actions',
    //   header: 'Actions',
    //   cell: () => {
    //     // const { inventory_id } = row.original
    //     return (
    //       <div>
    //         <div className="flex items-center gap-2 text-center">
    //           {/* <Edit size={'20px'} /> */}
    //           <Trash2 size={'20px'} />
    //         </div>
    //       </div>
  ]

export const ViewRequestColumns: ColumnDef<RequisitionNewRequestData>[] = [
  {
    id: 'inventory_id',
    accessorKey: 'inventory_id',
    header: 'ITEM NAME or PART NUMBER',
  },
  {
    accessorKey: 'quantity',
    header: 'REQUESTED QUANTITY',
  },
  {
    accessorKey: 'asset_id',
    header: 'ASSET ID',
  },
  {
    accessorKey: 'technical_specification',
    header: 'Technical Specifications',
  },
  {
    accessorKey: 'activity',
    header: 'Activity',
  },
]
