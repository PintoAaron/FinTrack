'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { requisitionColumns } from './columns'
import useRequistion from '@/hooks/useRequistion'

const RequisitionTable = () => {
  const { data, isLoading } = useRequistion()

  return (
    <div>
      <div className="bg-white p-1">
        <div className="bg-white p-4 rounded-lg shadow">
          <DataTable
            isLoading={isLoading}
            columns={requisitionColumns}
            data={data ? data : []}
            emptyDataMessage="No data available"
          />
        </div>
      </div>
    </div>
  )
}

export default RequisitionTable
