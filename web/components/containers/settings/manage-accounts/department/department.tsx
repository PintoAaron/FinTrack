'use client'
import React from 'react'
import AddDepartment from './AddDepartmentModal'
import DepartmentTable from './DepartmentTable'
import useDepartment from '@/hooks/useDepartment'

const Department = () => {
  const { getDepartments } = useDepartment()
  return (
    <div className="bg-white p-1">
      <div className="flex justify-end items-center mb-9">
        <AddDepartment />
      </div>

      <div className="bg-white p-4 rounded-lg shadow">
        <DepartmentTable
          isLoading={getDepartments.isLoading}
          data={getDepartments.data}
        />
      </div>
    </div>
  )
}

export default Department
