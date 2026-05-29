'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { supplierColumn } from './columns'
import { ISupplierType } from '@/@types/general.types'

const SupplierTable = ({
  data,
  isLoading,
}: {
  data: ISupplierType[] | undefined
  isLoading: boolean
}) => {
  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={supplierColumn}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default SupplierTable
