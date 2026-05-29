'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { accountColumns } from './columns'
import { useQuery } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { IUser } from '@/@types/auth.types'

interface UserTableProps {
  statusFilter: string
}

const UserTable = ({ statusFilter }: UserTableProps) => {
  const { data, isLoading } = useQuery({
    queryKey: ['user-accounts', statusFilter],
    queryFn: async () => {
      const response = fetchApi<IUser[]>({
        url: `users${statusFilter !== 'ALL' ? `?filterby=${statusFilter.toLowerCase()}` : ''}`,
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
          columns={accountColumns}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default UserTable
