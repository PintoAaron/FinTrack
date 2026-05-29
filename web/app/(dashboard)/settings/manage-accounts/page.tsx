import React from 'react'
import Accounts from '@/components/containers/settings/manage-accounts/users/Accounts'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TabsContent } from '@radix-ui/react-tabs'
import Roles from '@/components/containers/settings/manage-accounts/role/Roles'
import Department from '@/components/containers/settings/manage-accounts/department/department'

const AccountProfile = async () => {
  return (
    <div className=" flex gap-8 flex-col">
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/settings/manage-accounts',
            label: 'Manage Accounts',
          },
        ]}
      />
      <Tabs defaultValue={TABS.ACCOUNTS}>
        <TabsList className="flex w-full justify-start gap-5">
          <TabsTrigger value={TABS.ACCOUNTS}>Account</TabsTrigger>
          <TabsTrigger value={TABS.ROLES}>Roles</TabsTrigger>
          <TabsTrigger value={TABS.DEPARTMENTS}>Departments</TabsTrigger>
        </TabsList>
        <TabsContent className="mt-4" value={TABS.ACCOUNTS}>
          <Accounts />
        </TabsContent>
        <TabsContent className="mt-4" value={TABS.ROLES}>
          <Roles />
        </TabsContent>
        <TabsContent className="mt-4" value={TABS.DEPARTMENTS}>
          <Department />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AccountProfile

enum TABS {
  DEPARTMENTS = 'departments',
  ACCOUNTS = 'accounts',
  ROLES = 'roles',
}
