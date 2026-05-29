import React from 'react'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import Payable from '@/components/containers/accounting/payable/payable'

const page = () => {
  return (
    <div className=" flex gap-4 flex-col">
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/accounting',
            label: 'Accounting',
          },
          {
            href: '/accounting/payable',
            label: 'Payable',
          },
        ]}
      />

      <Payable />
    </div>
  )
}

export default page
