import CreatePurchaseRequest from '@/components/containers/requisition/purchase-request/CreateNewPurchase'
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
            href: '/requisition/purchase-request',
            label: `New Purchase Request`,
          },
        ]}
      />
      <h1 className="text-3xl font-bold">Create Purchase Request</h1>
      <CreatePurchaseRequest />
    </div>
  )
}

export default Page
