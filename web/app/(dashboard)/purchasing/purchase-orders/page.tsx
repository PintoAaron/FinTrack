import PoCompositionPage from '@/components/containers/purschasing/purchasing-orders/po-composition-page'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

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
            {
              href: '/purchasing/purchase-orders',
              label: `Purchasing Orders`,
            },
          ]}
        />
      </div>
      <div>
        <PoCompositionPage />
      </div>
    </div>
  )
}

export default page
