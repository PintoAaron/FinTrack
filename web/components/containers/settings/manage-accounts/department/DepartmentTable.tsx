'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import DepartmentColumn from './columns'
import { DepartmentData } from '@/@types/table.types'

const DepartmentTable = ({
  data,
  isLoading,
}: {
  data: DepartmentData[] | undefined
  isLoading: boolean
}) => {
  const columns = DepartmentColumn()
  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable isLoading={isLoading} columns={columns} data={data ?? []} />
      </div>
    </div>
  )
}

export default DepartmentTable
