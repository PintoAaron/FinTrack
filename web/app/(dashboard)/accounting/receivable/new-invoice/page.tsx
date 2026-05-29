import CreateNewInvoice from '@/components/containers/accounting/receivable/new-invoice/CreateNewInvoice'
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
            href: '/accounting',
            label: `Accounting`,
          },
          {
            href: '/receivable',
            label: `Account Receivable`,
          },
          {
            href: '/new-invoice',
            label: `New Invoice`,
          },
        ]}
      />
      <h1 className="text-3xl font-bold">Create New Invoice</h1>
      <CreateNewInvoice />
    </div>
  )
}

export default Page
