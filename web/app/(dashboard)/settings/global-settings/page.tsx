import React from 'react'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import InventoryCategory from '@/components/containers/settings/global-settings/inventory-category/InventoryCategory'
import AssetsCategory from '@/components/containers/settings/global-settings/asset-category/asset-category-from-global-settings'
import Storage from '@/components/containers/settings/global-settings/storage/Storage'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const page = () => {
  return (
    <div className="flex flex-col gap-4">
      <DashboardHeaderComponent
        links={[
          {
            href: '',
            label: 'Dashboard',
          },
          {
            href: '/settings/global-settings',
            label: 'Global Settings',
          },
        ]}
      />
      <Tabs defaultValue={TABS.ASSET_CATEGORY}>
        <TabsList className="flex w-full justify-start gap-5">
          <TabsTrigger value={TABS.ASSET_CATEGORY}>Asset Category</TabsTrigger>
          <TabsTrigger value={TABS.INVENTORY_CATEGORY}>
            Inventory Category
          </TabsTrigger>
          <TabsTrigger value={TABS.STORAGE}>Storage</TabsTrigger>
        </TabsList>
        <TabsContent className="mt-4" value={TABS.ASSET_CATEGORY}>
          <AssetsCategory />
        </TabsContent>
        <TabsContent className="mt-4" value={TABS.INVENTORY_CATEGORY}>
          <InventoryCategory />
        </TabsContent>
        <TabsContent className="mt-4" value={TABS.STORAGE}>
          <Storage />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default page

enum TABS {
  ASSET_CATEGORY = 'asset category',
  INVENTORY_CATEGORY = 'inventory category',
  STORAGE = 'storage',
}
