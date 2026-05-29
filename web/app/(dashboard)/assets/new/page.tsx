import AddAsset from '@/components/containers/assets/AddAsset'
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
              href: '/assets',
              label: 'Assets',
            },
            {
              href: '/assets/new',
              label: 'Add new asset',
            },
          ]}
        />
      </div>

      <AddAsset />
    </div>
  )
}

export default page
