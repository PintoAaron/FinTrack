'use client'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'
import AssetCards from './AssetCards'
import AssetCategories from './AssetCategories'
import AssetTable from './AssetTable'
import useAssets from '@/hooks/useAssets'
import Chart from '@/components/shared/Chart'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { IPermissions } from '@/@types/auth.types'
import GenerateReport from '@/components/GenerateReport'

const AssetPage = ({ userPermissions }: { userPermissions: IPermissions }) => {
  const [year, setYear] = React.useState(new Date().getFullYear())

  const handleYearChange = (value: number) => {
    setYear(value)
  }

  const { assetReport, getAssetCategories, getNewAssets, getAssets } =
    useAssets({
      year,
      options: {
        allAssets: true,
        assetReport: true,
        assetCategories: true,
        newAssets: true,
      },
    })

  return (
    <div className=" flex gap-4 flex-col">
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
        ]}
        buttons={
          <>
            {userPermissions.write ? (
              <div className="flex mb-5 gap-4">
                <GenerateReport data={getAssets.data || []} modelName="Asset" />
                <Link href="/assets/new">
                  <Button>Add New Asset</Button>
                </Link>
              </div>
            ) : null}
          </>
        }
      />
      <div className="bg-gray-100 py-6 flex flex-col gap-4">
        <AssetCards data={assetReport.data} isLoading={assetReport.isLoading} />

        <div className="flex px-4 justify-center gap-6 text-blue-950 mb-4">
          <Chart
            subTitle="NEW ASSETS ACQUIRED"
            title={'Reports'}
            data={getNewAssets.data}
            handleYearChange={handleYearChange}
          />
          <AssetCategories assetCategories={getAssetCategories.data} />
        </div>

        <div>
          <AssetTable isLoading={getAssets.isLoading} data={getAssets.data} />
        </div>
      </div>
    </div>
  )
}

export default AssetPage
