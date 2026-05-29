'use client'
import { fetchApi } from '@/utils/lib/fetch-client'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import Modal from '@/components/shared/Modal'
import { NewInvetoryCategoryFormFields } from '@/utils/constants/@inventory.data'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { addNewInventoryCategorySchema } from '@/validation/inventory.schema'
import { useMutation } from '@tanstack/react-query'
import React, { useState } from 'react'
import { toast } from 'sonner'
import {
  NewInventoryCategorySchemaType,
  InventoryCategoryType,
} from '@/@types/inventory.types'

const AddInventoryCategory = () => {
  const [open, setOpen] = useState(false)
  const queryClient = getQueryClient()

  const addCategory = async (values: NewInventoryCategorySchemaType) => {
    try {
      const promiseFunc = fetchApi<InventoryCategoryType>({
        url: 'inventory_category',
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
    mutationKey: ['addInventoryCategory'],
    mutationFn: async (data: NewInventoryCategorySchemaType) =>
      addCategory(data),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['inventoryCategories'] })
    },
  })

  const handleSubmit = (values: NewInventoryCategorySchemaType) => {
    mutation.mutateAsync(values)
  }

  return (
    <Modal
      onOpenChange={() => setOpen(!open)}
      open={open}
      trigger={
        <div className="bg-primary text-secondary hover:bg-primary/90 px-3 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
          Add New Inventory Category
        </div>
      }
    >
      <FormFieldTemplate<typeof addNewInventoryCategorySchema>
        title={
          <div className="text-left">
            <h2 className="text-3xl font-bold mb-2">Add New Category</h2>
          </div>
        }
        defaultValues={{
          inventory_category_name: '',
        }}
        fields={NewInvetoryCategoryFormFields}
        onSubmit={handleSubmit}
        schema={addNewInventoryCategorySchema}
        submitBtnText="Add Category"
        name="add-new-category-form"
      />
    </Modal>
  )
}

export default AddInventoryCategory
