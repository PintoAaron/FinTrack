import AddInventory from '@/components/containers/Inventory/AddInventory'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

const page = ({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { data: string }
}) => {
  const data = JSON.parse(searchParams.data)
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
            {
              href: '#',
              label: `${params.id}`,
            },
          ]}
        />
      </div>

      <AddInventory formType="Edit" formData={data} />
    </div>
  )
}

export default page
