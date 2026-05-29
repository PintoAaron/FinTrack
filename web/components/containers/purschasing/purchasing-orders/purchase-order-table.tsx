import { DataTable } from '@/components/ui/data-table'
import { fetchApi } from '@/utils/lib/fetch-client'
import { useQuery } from '@tanstack/react-query'
import React from 'react'
import { purchaseOrderColumns } from './columns'
import { IPurchaseOrder } from '@/@types/purchase.types'

const PurchaseOrderTable = ({ statusFilter }: { statusFilter: string }) => {
  const { data, isLoading } = useQuery({
    queryKey: ['purchase-orders', statusFilter],
    queryFn: async () => {
      const response = fetchApi<IPurchaseOrder[]>({
        url: `orders${statusFilter !== 'ALL' ? `?filterby=${statusFilter.toLowerCase()}` : ''}`,
        method: 'GET',
      })
      return response
    },
  })

  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={purchaseOrderColumns}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default PurchaseOrderTable
