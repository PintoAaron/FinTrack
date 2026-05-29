import React, { Suspense } from 'react'
import BreadcrumbTemplate from '@/components/shared/BreadcrumbTemplate'
import { RoleForm } from '@/components/containers/settings/manage-accounts/role/RoleForm'

const page = () => {
  return (
    <div>
      <div className="flex items-start text-primary">
        <BreadcrumbTemplate
          links={[
            {
              href: '/dashboard',
              label: 'Dashboard',
            },
            {
              href: '/settings/manage-accounts',
              label: 'Manage Accounts',
            },
            {
              href: '/manage-accounts/add-new-role',
              label: 'Add New Role',
            },
          ]}
        />
      </div>
      <Suspense fallback={<div>Loading...</div>}>
        <RoleForm />
      </Suspense>
    </div>
  )
}

export default page
