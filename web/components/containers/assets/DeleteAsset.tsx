import React, { FC } from 'react'
import { Trash } from 'react-feather'
import {
  Dialog,
  DialogTitle,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { fetchApi } from '@/utils/lib/fetch-client'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { toast } from 'sonner'
import { AssetType } from '@/@types/asset.types'

interface DeleteProp {
  id: number
  assetName: string
}

const DeleteAsset: FC<DeleteProp> = ({ id, assetName }) => {
  const { handleSubmit } = useForm()
  const [open, setOpen] = React.useState(false)
  const queryClient = getQueryClient()

  const mutation = useMutation({
    mutationKey: ['delete-asset'],
    mutationFn: async (id: number) => {
      try {
        const promiseFunc = fetchApi<AssetType>({
          url: `assets/${id}`,
          method: 'DELETE',
        })
        toast.promise(promiseFunc, {
          success: `${assetName} deleted successfully`,
          loading: 'Deleting asset..',
          error: 'Failed to delete asset',
        })
        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete asset')
        throw error
      }
    },

    onSettled: () => {
      setOpen(false)
      queryClient.invalidateQueries({ queryKey: ['assets'] })
    },
  })

  const handleDelete = async () => {
    if (!id) return
    mutation.mutateAsync(id)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTitle></DialogTitle>
        <DialogTrigger>
          <button>
            <Trash height="15px" width="15px" color="#521318" />
          </button>
        </DialogTrigger>
        <DialogContent>
          <form onSubmit={handleSubmit(handleDelete)}>
            <p className="text-center mb-5">
              Are you sure you want to delete{' '}
              <strong className="text-red-700">{assetName} </strong> ??{' '}
            </p>
            <div className="flex space-x-1">
              <Button
                className="w-1/2 hover:bg-red-800"
                type="submit"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? 'Deleting Asset' : 'Yes'}
              </Button>
              <DialogClose asChild>
                <Button className="text-black bg-secondary shadow-custom w-1/2">
                  No
                </Button>
              </DialogClose>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DeleteAsset
