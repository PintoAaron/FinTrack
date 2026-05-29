'use client'
import React, { FC, useState } from 'react'
import { Trash } from 'react-feather'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { fetchApi } from '@/utils/lib/fetch-client'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { AssetCategoryType } from '@/@types/asset.types'

interface DeleteProp {
  id: number
  categoryName: string
}

const DeleteAssetCat: FC<DeleteProp> = ({ id, categoryName }) => {
  const [open, setOpen] = useState(false)
  const queryClient = getQueryClient()

  const deleteCategory = async () => {
    try {
      const promiseFunc = fetchApi<AssetCategoryType>({
        url: `asset_category/${id}`,
        method: 'DELETE',
      })
      toast.promise(promiseFunc, {
        loading: 'Deleting category...',
        success: 'Category deleted successfully',
        error: 'Failed to delete category',
      })
      setOpen(false)
      const res = await promiseFunc
      return res
    } catch (error: any) {
      console.log('🚀 ~ mutationFn: ~ error:', error)
      toast.error(error.message || 'Failed to delete caategory')
      throw error
    }
  }
  const mutation = useMutation({
    mutationKey: ['addAssetCategory'],
    mutationFn: async () => deleteCategory(),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['assetCategories'] })
    },
  })

  const handleSubmit = () => {
    mutation.mutate()
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <Trash height="15px" width="15px" color="#521318" />
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>
            <p className="text-center mb-5">
              Are you sure you want to delete{' '}
              <strong className="text-red-700">
                {categoryName.toUpperCase()}
              </strong>
              ??
            </p>
          </DialogTitle>
          <div>
            <div className="flex space-x-1">
              <Button
                onClick={handleSubmit}
                className="w-1/2 hover:bg-red-800"
                type="submit"
              >
                Yes
              </Button>
              <DialogClose asChild>
                <div className=" w-1/2 text-black border border-primary bg-secondary hover:bg-primary/90 px-3 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
                  No
                </div>
              </DialogClose>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DeleteAssetCat
