import React, { useState } from 'react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Edit } from 'react-feather'
import { addNewInventoryCategorySchema } from '@/validation/inventory.schema'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { NewInvetoryCategoryFormFields } from '@/utils/constants/@inventory.data'
import { fetchApi } from '@/actions/api'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import {
  InventoryCategoryType,
  NewInventoryCategorySchemaType,
} from '@/@types/inventory.types'
interface EditInventoryCategoryProps {
  id: number
  categoryName: string
}

const EditInventoryCategory: React.FC<EditInventoryCategoryProps> = ({
  id,
  categoryName,
}) => {
  const [open, setOpen] = useState(false)
  const queryClient = getQueryClient()

  const editCategory = async (values: NewInventoryCategorySchemaType) => {
    try {
      const promiseFunc = fetchApi<InventoryCategoryType>({
        url: `inventory_category/${id}`,
        method: 'PUT',
        body: JSON.stringify(values),
      })
      toast.promise(promiseFunc, {
        loading: 'Updating category...',
        success: 'Category updated successfully',
        error: 'Failed to update category',
      })
      setOpen(false)
      const res = await promiseFunc
      return res
    } catch (error: any) {
      toast.error(error.message || 'Failed to update category')
      throw error
    }
  }

  const mutation = useMutation({
    mutationKey: ['addInventoryCategory'],
    mutationFn: async (data: NewInventoryCategorySchemaType) =>
      editCategory(data),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['inventoryCategories'] })
    },
  })

  const handleSubmit = (values: NewInventoryCategorySchemaType) => {
    mutation.mutate(values)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <Edit height="15px" width="15px" color="#002161" />
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>
            <h2 className="text-3xl font-bold mb-2">
              Update Existing Category
            </h2>
          </DialogTitle>
          <FormFieldTemplate<typeof addNewInventoryCategorySchema>
            title={''}
            defaultValues={{
              inventory_category_name: categoryName,
            }}
            fields={NewInvetoryCategoryFormFields}
            onSubmit={handleSubmit}
            schema={addNewInventoryCategorySchema}
            customBtn={
              <div className="flex items-center justify-between flex-col w-full lg:w-full md:flex-row gap-4 mt-6">
                <DialogClose asChild>
                  <Button className="text-black w-1/2 hover:bg-active bg-secondary border border-danger ">
                    Cancel
                  </Button>
                </DialogClose>

                <Button className="w-1/2" type="submit">
                  Update Inventory Category
                </Button>
              </div>
            }
            name="add-new-category-form"
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

export default EditInventoryCategory
