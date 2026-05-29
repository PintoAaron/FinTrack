import { ClientData } from '@/@types/table.types'
import ClientForm from '@/components/containers/client/ClientForm'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

const page = ({ searchParams }: { searchParams: { data: string } }) => {
  const decodedData: ClientData = JSON.parse(searchParams.data)
  return (
    <>
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/client',
            label: 'Client',
          },
          {
            href: '/client/new',
            label: 'Edit Client',
          },
        ]}
      />
      <div>
        <ClientForm formType="Edit" formData={decodedData} />
      </div>
    </>
  )
}

export default page
