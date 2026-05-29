'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { payableColumns } from './columns'
import { useQuery } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { PayableData } from '@/@types/table.types'

interface TableProps {
  filter: string
  isMainPage?: boolean
}

const PayableTable = ({ filter, isMainPage = false }: TableProps) => {
  const { data, isLoading } = useQuery({
    queryKey: ['payables', filter],
    queryFn: async () => {
      const response = fetchApi<PayableData[]>({
        url: `account-payables${filter !== 'ALL' ? `?filterby=${filter}` : ''}`,
        method: 'GET',
      })
      return response
    },
  })

  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          columns={payableColumns}
          isLoading={isLoading}
          skeletonRowLength={4}
          data={data ?? []}
          emptyDataMessage="No data available"
          enableSearch={!isMainPage}
          includePagination={!isMainPage}
          limitRows={isMainPage ? 5 : undefined}
          viewMoreLink={isMainPage ? '/accounting/payable' : undefined}
        />
      </div>
    </div>
  )
}

export default PayableTable
