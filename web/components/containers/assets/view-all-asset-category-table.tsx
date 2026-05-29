'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { assetCategoryColumn } from '../settings/global-settings/asset-category/columns'
import { AssetCategoryType } from '@/@types/asset.types'

const ViewAssetCategories = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['assetCategories'],
    queryFn: async () => {
      const response = await fetchApi<AssetCategoryType[]>({
        url: 'asset_category',
        method: 'GET',
      })
      return response
    },
    select(data) {
      return data.map((item, index) => ({
        categoryCode: `S${(index + 1).toString().padStart(3, '0')}`,
        id: item.id,
        categoryName: item.asset_category_name,
        numberOfUsers: item.asset_count,
        createdDate: new Date(item.created_at).toLocaleDateString(),
      }))
    },
  })

  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable
          isLoading={isLoading}
          columns={assetCategoryColumn}
          data={data ?? []}
        />
      </div>
    </div>
  )
}

export default ViewAssetCategories
