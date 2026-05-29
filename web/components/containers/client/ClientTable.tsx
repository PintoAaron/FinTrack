'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { clientColumn } from './columns'
import { IClientType } from '@/@types/general.types'

const ClientTable = ({
  data,
  isLoading,
}: {
  data: IClientType[] | undefined
  isLoading: boolean
}) => {
  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={clientColumn}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default ClientTable
