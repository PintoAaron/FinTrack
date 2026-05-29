'use client'
import { DataTable } from '@/components/ui/data-table'
import type React from 'react'
import { rolesColumn } from './columns'
import type { IRoleType } from '@/@types/general.types'

interface RoleTableProps {
  data: IRoleType[] | undefined
  isLoading: boolean
}

const RoleTable: React.FC<RoleTableProps> = ({ data, isLoading }) => {
  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={rolesColumn}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default RoleTable
