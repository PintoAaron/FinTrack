import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { storageColumn } from './columns'
import { StorageType } from '@/@types/general.types'

const StorageTable = ({
  data,
  isLoading,
}: {
  data: StorageType[] | undefined
  isLoading: boolean
}) => {
  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={storageColumn}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default StorageTable
