'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { purchaseColumns } from './columns'
import usePurchase from '@/hooks/usePurchase'

const PurchasingTable = () => {
  const { data, isLoading } = usePurchase({})

  return (
    <div>
      <div className="bg-white p-1">
        <div className="bg-white p-4 rounded-lg shadow">
          <DataTable
            isLoading={isLoading}
            columns={purchaseColumns}
            data={data ? data : []}
            emptyDataMessage="No data available"
          />
        </div>
      </div>
    </div>
  )
}

export default PurchasingTable
