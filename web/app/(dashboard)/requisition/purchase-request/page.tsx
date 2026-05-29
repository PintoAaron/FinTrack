import PurchasingTable from '@/components/containers/purschasing/purchasingTable'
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
            label: `Purchase Requests`,
          },
        ]}
      />
      <h1 className="text-2xl my-4 font-bold">Purchase Requests</h1>
      <PurchasingTable />
    </div>
  )
}

export default Page
