'use client'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'
import InventoryCards from './InventoryCards'
import RequestedInventories from './RequestedInventories'
import InventoryTable from './InventoryTable'
import Chart from '@/components/shared/Chart'
import useInventory from '@/hooks/useInventory'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { IPermissions } from '@/@types/auth.types'
import GenerateReport from '@/components/GenerateReport'

const InventoryPageComposition = ({
  userPermission,
}: {
  userPermission: IPermissions
}) => {
  const [year, setYear] = React.useState(new Date().getFullYear())

  const handleYearChange = (value: number) => {
    setYear(value)
  }

  const { inventoryReport, getRequestPerMonth, getAllInventories } =
    useInventory({
      year,
      options: {
        allInventories: true,
        inventoryCategories: true,
        inventoryReport: true,
        perMonth: true,
      },
    })

  return (
    <div className="flex gap-4 align-center flex-col">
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
        ]}
        buttons={
          <>
            {userPermission.write ? (
              <div className="flex gap-4">
                <GenerateReport
                  data={getAllInventories.data || []}
                  modelName="Inventory"
                />
                <Link href="/inventory/new">
                  <Button>Add New Inventory</Button>
                </Link>
              </div>
            ) : null}
          </>
        }
      />
      <div className="bg-gray-100 flex flex-col gap-4  py-6">
        <InventoryCards
          data={inventoryReport.data}
          isLoading={inventoryReport.isLoading}
        />
        <div className="flex px-4 justify-center gap-6 text-blue-950 mb-4">
          <Chart
            handleYearChange={handleYearChange}
            data={getRequestPerMonth.data}
            title="Total request"
            subTitle="Performance"
          />
          <RequestedInventories
            mostReqestedInventories={
              inventoryReport.data?.most_requested_inventory
            }
          />
        </div>

        <div>
          <InventoryTable
            isLoading={getAllInventories.isLoading}
            data={getAllInventories.data}
          />
        </div>
      </div>
    </div>
  )
}

export default InventoryPageComposition
