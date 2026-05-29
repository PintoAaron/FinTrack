import React from 'react'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import GenerateReport from '@/components/GenerateReport'
import AccountPage from '@/components/containers/accounting/accounting-page-composition'

const AccountingPage = () => {
  const data: [] = []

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
        ]}
        buttons={
          <>
            <div className="flex mb-5 gap-4">
              <GenerateReport data={data || []} modelName="Accounting" />
            </div>
          </>
        }
      />

      <AccountPage />
    </div>
  )
}

export default AccountingPage
