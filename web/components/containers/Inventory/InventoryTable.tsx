import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { inventoryColumns } from './columns'
import { InventoryData } from '@/@types/inventory.types'

const InventoryTable = ({
  data,
  isLoading,
}: {
  data: InventoryData[] | undefined
  isLoading: boolean
}) => {
  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={inventoryColumns}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default InventoryTable
