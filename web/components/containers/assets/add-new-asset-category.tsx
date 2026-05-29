'use client'
import { fetchApi } from '@/utils/lib/fetch-client'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import Modal from '@/components/shared/Modal'
import { addNewAssetCategoryFormFields } from '@/utils/constants/@assets.data'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { addNewAssetCategorySchema } from '@/validation/assets.schema'
import { useMutation } from '@tanstack/react-query'
import React, { useState } from 'react'
import { toast } from 'sonner'
import {
  AddNewAssetCategorySchemaType,
  AssetCategoryType,
} from '@/@types/asset.types'

const AddNewAssetCategory = () => {
  const queryClient = getQueryClient()
  const [open, setOpen] = useState(false)

  const addCategory = async (values: AddNewAssetCategorySchemaType) => {
    try {
      const promiseFunc = fetchApi<AssetCategoryType>({
        url: 'asset_category',
        method: 'POST',
        body: JSON.stringify(values),
      })
      toast.promise(promiseFunc, {
        loading: 'Adding category...',
        success: 'Category added successfully',
        error: 'Failed to Add Category',
      })
      setOpen(false)
      const res = await promiseFunc
      return res
    } catch (error: any) {
      toast.error(error.message || 'Failed to add category')
      throw error
    }
  }
  const mutation = useMutation({
    mutationKey: ['addAssetCategory'],
    mutationFn: async (data: AddNewAssetCategorySchemaType) =>
      addCategory(data),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['assetCategories'] })
    },
  })

  const handleSubmit = (values: AddNewAssetCategorySchemaType) => {
    mutation.mutateAsync(values)
  }
  return (
    <Modal
      onOpenChange={() => setOpen(!open)}
      open={open}
      trigger={
        <div className="bg-primary text-secondary hover:bg-primary/90 px-3 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
          Add New Asset Category
        </div>
      }
    >
      <FormFieldTemplate<typeof addNewAssetCategorySchema>
        title={
          <div className="text-left">
            <h2 className="text-3xl font-bold mb-2">Add New Category</h2>
          </div>
        }
        defaultValues={{
          asset_category_name: '',
        }}
        fields={addNewAssetCategoryFormFields}
        onSubmit={handleSubmit}
        schema={addNewAssetCategorySchema}
        submitBtnText="Add Category"
        name="add-new-category-form"
      />
    </Modal>
  )
}

export default AddNewAssetCategory
