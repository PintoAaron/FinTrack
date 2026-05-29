import CreateNewRequest from '@/components/containers/requisition/new-request/CreateNewRequest'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

const Page = () => {
  return (
    <div className=" flex gap-4 flex-col">
      <DashboardHeaderComponent
        links={[
          {
            href: '/',
            label: 'Dashboard',
          },
          {
            href: '/requisition',
            label: `Requisition`,
          },
          {
            href: '/requisition/new-request',
            label: `New Request`,
          },
        ]}
      />
      <h1 className="text-3xl font-bold">Create New Request</h1>
      <CreateNewRequest />
    </div>
  )
}

export default Page
