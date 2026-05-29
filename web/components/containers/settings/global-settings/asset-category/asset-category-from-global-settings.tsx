import React from 'react'
import ViewAssetCategories from '@/components/containers/assets/view-all-asset-category-table'
import AddNewCategory from '@/components/containers/assets/add-new-asset-category'

const AssetsCategory = () => {
  return (
    <div className="bg-white p-1">
      <div className="flex justify-end items-center mb-9">
        <AddNewCategory />
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <ViewAssetCategories />
      </div>
    </div>
  )
}

export default AssetsCategory
