'use client'
import { DataTable } from '@/components/ui/data-table'
import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { inventoryCategoryColumns } from '@/components/containers/settings/global-settings/inventory-category/columns'
import { InventoryCategoryType } from '@/@types/inventory.types'

const ViewInventoryCategories = () => {
  const { data } = useQuery({
    queryKey: ['inventoryCategories'],
    queryFn: async () => {
      const response = await fetchApi<InventoryCategoryType[]>({
        url: 'inventory_category',
        method: 'GET',
      })
      return response
    },
    select(data) {
      return data.map((item, index) => ({
        categoryCode: `S${(index + 1).toString().padStart(3, '0')}`,
        id: item.id,
        categoryName: item.inventory_category_name,
        numberOfCat: item.inventory_count,
        createdDate: new Date(item.created_at).toLocaleDateString(),
      }))
    },
  })

  return (
    <div className="bg-white p-1">
      <div className="bg-white p-4 rounded-lg shadow">
        <DataTable columns={inventoryCategoryColumns} data={data ?? []} />
      </div>
    </div>
  )
}

export default ViewInventoryCategories
