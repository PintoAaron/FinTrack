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
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { addNewAssetCategoryFormFields } from '@/utils/constants/@assets.data'
import { addNewAssetCategorySchema } from '@/validation/assets.schema'
import { fetchApi } from '@/utils/lib/fetch-client'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import {
  AddNewAssetCategorySchemaType,
  AssetCategoryType,
} from '@/@types/asset.types'

interface EditAssetCategoryProps {
  id: number
  categoryName: string
}

const EditAssetCategory: React.FC<EditAssetCategoryProps> = ({
  id,
  categoryName,
}) => {
  const [open, setOpen] = useState(false)
  const queryClient = getQueryClient()

  const editCategory = async (values: AddNewAssetCategorySchemaType) => {
    try {
      const promiseFunc = fetchApi<AssetCategoryType>({
        url: `asset_category/${id}`,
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
    mutationKey: ['addAssetCategory'],
    mutationFn: async (data: AddNewAssetCategorySchemaType) =>
      editCategory(data),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['assetCategories'] })
    },
  })

  const handleSubmit = (values: AddNewAssetCategorySchemaType) => {
    mutation.mutateAsync(values)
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
          <FormFieldTemplate<typeof addNewAssetCategorySchema>
            title={''}
            defaultValues={{
              asset_category_name: categoryName,
            }}
            fields={addNewAssetCategoryFormFields}
            onSubmit={handleSubmit}
            schema={addNewAssetCategorySchema}
            customBtn={
              <div className="flex items-center justify-between flex-col w-full lg:w-full md:flex-row gap-4 mt-6">
                <DialogClose asChild>
                  <Button className="text-black w-1/2 hover:bg-active bg-secondary border border-danger ">
                    Cancel
                  </Button>
                </DialogClose>

                <Button className="w-1/2" type="submit">
                  Update Asset Category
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

export default EditAssetCategory
