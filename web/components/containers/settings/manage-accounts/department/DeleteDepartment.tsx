import React, { useState } from 'react'
import { Trash } from 'react-feather'
import {
  Dialog,
  DialogTitle,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { toast } from 'sonner'
import { IDepartment } from '@/@types/general.types'
import { useRouter } from 'next/navigation'

const DeleteDepartment = ({
  id,
  departmentName,
}: {
  id: number
  departmentName: string
}) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const queryClient = getQueryClient()

  const mutation = useMutation({
    mutationKey: ['deleteDepartment'],
    mutationFn: async () => {
      try {
        const promiseFunc = fetchApi<IDepartment>({
          url: `departments/${id}`,
          method: 'DELETE',
        })
        toast.promise(promiseFunc, {
          loading: 'Deleting Department...',
          success: 'Department deleted successfully',
          error: 'Failed to add department',
        })
        setOpen(false)
        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete department')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      router.refresh()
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
              <strong className="text-red-700">{departmentName} </strong> ??{' '}
            </p>
          </DialogTitle>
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
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DeleteDepartment
