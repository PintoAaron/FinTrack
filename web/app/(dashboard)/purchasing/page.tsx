'use client'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'
import { Button } from '@/components/ui/button'
import PurchasingCards from '@/components/containers/purschasing/purchasing-cards'
import PurchasingTable from '@/components/containers/purschasing/purchasingTable'
const page = () => {
  return (
    <div className=" flex gap-4 flex-col">
      <div className=" flex gap-4 flex-col">
        <DashboardHeaderComponent
          links={[
            {
              href: '/dashboard',
              label: 'Dashboard',
            },
            {
              href: '/purchasing',
              label: `Purchasing`,
            },
          ]}
          buttons={
            <>
              <Button variant={'outline'}>Generate Report</Button>
            </>
          }
        />
        <div className=" py-6 flex flex-col gap-4">
          <PurchasingCards />
        </div>
        <div>
          <PurchasingTable />
        </div>
      </div>
    </div>
  )
}

export default page
