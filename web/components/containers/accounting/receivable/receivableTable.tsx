'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { receivableColumns } from './columns'
import { useQuery } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { ReceivableData } from '@/@types/table.types'

interface TableProps {
  filter: string
  isMainPage?: boolean
}

const ReceivableTable = ({ filter, isMainPage = false }: TableProps) => {
  const { data, isLoading } = useQuery({
    queryKey: ['receivables', filter],
    queryFn: async () => {
      const response = fetchApi<ReceivableData[]>({
        url: `account-receivables${filter !== 'ALL' ? `?filterby=${filter}` : ''}`,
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
          columns={receivableColumns}
          data={data ?? []}
          emptyDataMessage="No data available"
          enableSearch={!isMainPage}
          includePagination={!isMainPage}
          limitRows={isMainPage ? 5 : undefined}
          viewMoreLink={isMainPage ? '/accounting/receivable' : undefined}
        />
      </div>
    </div>
  )
}

export default ReceivableTable
