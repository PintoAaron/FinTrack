import React from 'react'
import { MdInventory } from 'react-icons/md'
import Card from '@/components/shared/InfoCard'
import { Skeleton } from '@/components/ui/skeleton'
import { IAssetReport } from '@/@types/asset.types'

const AssetCards = ({
  data,
  isLoading,
}: {
  data: IAssetReport | undefined
  isLoading: boolean
}) => {
  if (isLoading) {
    return (
      <div className="flex px-4 justify-start gap-6">
        <Skeleton className=" w-1/4 h-[100px] rounded-lg bg-white" />
        <Skeleton className=" w-1/4 h-[100px] rounded-lg bg-white" />
        <Skeleton className=" w-1/4 h-[100px] rounded-lg bg-white" />
        <Skeleton className=" w-1/4 h-[100px] rounded-lg bg-white" />
      </div>
    )
  }

  return (
    <div className="flex px-4 justify-start items-center gap-4 overflow-x-scroll py-4">
      {data ? (
        <>
          <Card
            name="number of assets"
            count={String(data?.total_assets)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="new assets"
            count={String(data?.total_new_assets)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="categories of assets"
            count={String(data?.total_assets_category)}
            icon={<MdInventory size={25} color="white" />}
            href="/assets/view-asset-categories"
          />
        </>
      ) : null}
    </div>
  )
}

export default AssetCards
