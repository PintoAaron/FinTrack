import AddInventory from '@/components/containers/Inventory/AddInventory'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

const page = () => {
  return (
    <div>
      <div>
        <DashboardHeaderComponent
          links={[
            {
              href: '/dashboard',
              label: 'Dashboard',
            },
            {
              href: '/inventory',
              label: 'Inventory',
            },
            {
              href: '/inventory/new',
              label: 'Add New Inventory',
            },
          ]}
        />
      </div>

      <AddInventory />
    </div>
  )
}

export default page
