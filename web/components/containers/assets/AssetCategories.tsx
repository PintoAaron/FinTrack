import { AssetCategoryType } from '@/@types/asset.types'
import Link from 'next/link'
import React from 'react'

const AssetCategories = ({
  assetCategories,
}: {
  assetCategories: AssetCategoryType[] | undefined
}) => {
  return (
    <div className="w-2/5 h-[50rem] overflow-y-auto bg-white p-4 rounded-lg shadow-sm text-blue-950">
      <h3 className="text-sm mb-4 font-bold">CATEGORIES OF ASSETS</h3>

      <div className="bg-white p-3 flex justify-between">
        <h1 className="text-blue-950 flex items-center text-sm">CATEGORIES</h1>
        <Link
          href={'/assets/view-asset-categories'}
          className="text-blue-950 flex items-center text-sm cursor-pointer"
        >
          SEE ALL
        </Link>
      </div>

      <div className="p-3 flex-col flex gap-5">
        {assetCategories?.slice(0, 8).map((category) => (
          <div
            key={category.id}
            className="flex flex-col justify-between py-3 border-b border-gray-200"
          >
            <div className="flex justify-between">
              <p className="capitalize">{category?.asset_category_name}</p>
              <p>{category?.asset_count}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AssetCategories
