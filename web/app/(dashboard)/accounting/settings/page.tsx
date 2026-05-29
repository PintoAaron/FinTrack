import React from 'react'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import AccountSettings from '@/components/containers/accounting/settings/acct-settings'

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
            href: '/accounting/receivable',
            label: 'Accounting Settings',
          },
        ]}
      />

      <AccountSettings />
    </div>
  )
}

export default page
