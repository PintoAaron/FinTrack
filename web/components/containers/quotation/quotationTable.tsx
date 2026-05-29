'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { quotationColumns } from './columns'
import useQuotation from '@/hooks/useQuotation'

const QuotationTable = () => {
  const { fetchAllQuotations } = useQuotation()
  const { data, isLoading } = fetchAllQuotations()

  return (
    <div>
      <div className="bg-white p-1">
        <div className="bg-white p-4 rounded-lg shadow">
          <DataTable
            isLoading={isLoading}
            columns={quotationColumns}
            data={data ? data : []}
            emptyDataMessage="No data available"
          />
        </div>
      </div>
    </div>
  )
}

export default QuotationTable
