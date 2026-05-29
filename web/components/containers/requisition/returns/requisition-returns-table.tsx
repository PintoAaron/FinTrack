'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { returnsColumns } from './returns-columns'
import { IReturns } from '@/@types/requisition.types'

const RequisitionReturnsTable = ({ data }: { data: IReturns[] }) => {
  return (
    <div>
      <div className="bg-white p-1">
        <div className="bg-white p-4 rounded-lg shadow">
          <DataTable
            columns={returnsColumns}
            data={data ?? []}
            emptyDataMessage="No data available"
          />
        </div>
      </div>
    </div>
  )
}

export default RequisitionReturnsTable
