'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { inventoryCategoryColumns } from './columns'
import { InventoryCategoryData } from '@/@types/inventory.types'

const InventoryCategoryTable = ({
  data,
  isLoading,
}: {
  data: InventoryCategoryData[] | undefined
  isLoading: boolean
}) => {
  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={inventoryCategoryColumns}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default InventoryCategoryTable
