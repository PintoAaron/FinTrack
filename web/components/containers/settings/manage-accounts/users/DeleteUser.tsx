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
import { IUser } from '@/@types/auth.types'
import { useRouter } from 'next/navigation'

const DeleteUser = ({ rowData }: { rowData: IUser }) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const queryClient = getQueryClient()

  const deleteUser = async () => {
    try {
      const promiseFunc = fetchApi<IUser>({
        url: `users/${rowData.id}`,
        method: 'DELETE',
      })
      toast.promise(promiseFunc, {
        loading: 'Deleting User...',
        success: 'User deleted successfully',
        error: 'Failed to Delete User',
      })
      setOpen(false)
      const res = await promiseFunc
      return res
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user')
      throw error
    }
  }

  const mutation = useMutation({
    mutationKey: ['deleteUser'],
    mutationFn: async () => deleteUser(),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['user-accounts'] })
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
              Are you sure you want to delete user -{' '}
              <strong className="text-red-700">
                {rowData.user_name.toUpperCase()}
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

export default DeleteUser
