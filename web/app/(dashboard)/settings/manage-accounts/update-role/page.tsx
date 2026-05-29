import { IRoleType } from '@/@types/general.types'
import { RoleForm } from '@/components/containers/settings/manage-accounts/role/RoleForm'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React, { Suspense } from 'react'

const page = ({ searchParams }: { searchParams: { data: string } }) => {
  const decodedData: IRoleType = JSON.parse(searchParams.data)
  return (
    <>
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/settings/manage-accounts',
            label: 'Mange Accounts',
          },
          {
            href: '/manage-accounts/add-new-role',
            label: 'Edit Role',
          },
        ]}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <RoleForm formType="Edit" formData={decodedData} />
      </Suspense>
    </>
  )
}

export default page
