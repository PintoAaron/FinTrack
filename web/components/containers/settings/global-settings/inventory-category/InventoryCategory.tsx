'use client'
import React from 'react'
import InventoryCategoryTable from './inventory-category-table'
import useInventoryCategory from '@/hooks/useInventoryCategory'
import AddInventoryCategory from './add-Inventory-category-modal'

const InventoryCategory = () => {
  const { getInventoryCategories } = useInventoryCategory()
  return (
    <div className="bg-white p-1">
      <div className="flex justify-end items-center mb-9">
        <AddInventoryCategory />
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <InventoryCategoryTable
          isLoading={getInventoryCategories.isLoading}
          data={getInventoryCategories.data}
        />
      </div>
    </div>
  )
}

export default InventoryCategory
