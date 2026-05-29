import { SupplierData } from '@/@types/table.types'
import SupplierForm from '@/components/containers/supplier/SupplierForm'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

const page = ({ searchParams }: { searchParams: { data: string } }) => {
  const decodedData: SupplierData = JSON.parse(searchParams.data)
  return (
    <>
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/supplier',
            label: 'Supplier',
          },
          {
            href: '/supplier/new',
            label: 'Edit Supplier',
          },
        ]}
      />
      <div>
        <SupplierForm formType="Edit" formData={decodedData} />
      </div>
    </>
  )
}

export default page
