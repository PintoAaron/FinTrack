import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { assetColumns } from './columns'
import { AssetData } from '@/@types/asset.types'

const AssetTable = ({
  data,
  isLoading,
}: {
  data: AssetData[] | undefined
  isLoading: boolean
}) => {
  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={assetColumns}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default AssetTable
