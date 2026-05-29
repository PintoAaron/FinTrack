import React, { FC } from 'react'
import { Trash2 } from 'lucide-react'
import {
  Dialog,
  DialogTitle,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { fetchApi } from '@/utils/lib/fetch-client'
import { IPurchase } from '@/@types/general.types'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { toast } from 'sonner'

interface DeleteProp {
  id: number
}

const DeletePurchase: FC<DeleteProp> = ({ id }) => {
  const { handleSubmit } = useForm()
  const [open, setOpen] = React.useState(false)
  const queryClient = getQueryClient()

  const mutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        const promiseFunc = fetchApi<IPurchase>({
          url: `purchase/${id}`,
          method: 'DELETE',
        })
        toast.promise(promiseFunc, {
          loading: 'Deleting Purchase Request...',
          success: `Purchase Request deleted successfully`,
          error: `Failed to delete Purchase Request`,
        })
        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete Purchase Request')
        throw error
      }
    },
    onSettled: () => {
      setOpen(false)
      queryClient.invalidateQueries({ queryKey: ['purchase'] })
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
            <Trash2 className="w-4 h-4 cursor-pointer" />
          </button>
        </DialogTrigger>
        <DialogContent>
          <form onSubmit={handleSubmit(handleDelete)}>
            <p className="text-center mb-5">
              Are you sure you want to delete this Purchase Request?
            </p>
            <div className="flex space-x-1">
              <Button
                className="w-1/2 hover:bg-red-800"
                type="submit"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? 'Deleting Request' : 'Yes'}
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

export default DeletePurchase
