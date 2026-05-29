'use client'
import React, { useState } from 'react'
import { IUser } from '@/@types/auth.types'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog'
import { fetchApi } from '@/utils/lib/fetch-client'
import { useRouter } from 'next/navigation'
import { UserFormFields } from '@/utils/constants/@user.data'
import { updateUserSchema } from '@/validation/user.schema'
import { toast } from 'sonner'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { AddNewUserType, UpdateUserType } from '@/@types/general.types'
import useDepartment from '@/hooks/useDepartment'
import useRole from '@/hooks/useRole'
import { useMutation } from '@tanstack/react-query'
import { Edit } from 'lucide-react'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { Button } from '@/components/ui/button'

const EditUserAccount = ({ formData }: { formData?: IUser }) => {
  const router = useRouter()
  const queryClient = getQueryClient()
  const [open, setOpen] = useState(false)
  const { getAllDepartments } = useDepartment()
  const { getAllRoles } = useRole()

  const currentSchema = updateUserSchema

  const mutation = useMutation({
    mutationKey: ['edit-user'],
    mutationFn: async (data: UpdateUserType) => {
      try {
        const promiseFunc = fetchApi({
          url: `users/${formData?.id}`,
          method: 'PUT',
          body: JSON.stringify(data),
        })

        toast.promise(promiseFunc, {
          success: 'User Updated successfully',
          loading: `Updating user details...`,
          error: 'Failed to Update User',
        })
        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to update user')
        throw error
      }
    },
    onSettled: () => {
      router.refresh()
      queryClient.invalidateQueries({ queryKey: ['user-accounts'] })
    },
    onSuccess: () => {
      setOpen(false)
      router.refresh()
      router.push('/settings/manage-accounts')
    },
  })

  const handleSubmit = async (data: AddNewUserType | UpdateUserType) => {
    try {
      mutation.mutateAsync(data)
    } catch (error) {
      console.error(error)
    }
  }

  const userForm = UserFormFields({
    role: getAllRoles.data ?? [],
    department: getAllDepartments.data ?? [],
  })

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <Edit height="15px" width="15px" color="#002161" />
        </DialogTrigger>
        <DialogContent>
          <FormFieldTemplate<typeof currentSchema>
            schema={currentSchema}
            fields={userForm}
            defaultValues={{
              department_id: String(formData?.dept?.id) ?? '',
              role_id: String(formData?.role_play?.id) ?? undefined,
              email: formData?.email ?? '',
              user_name: formData?.user_name ?? '',
              status: formData?.status ?? '',
            }}
            onSubmit={handleSubmit}
            title={
              <div className="text-textc py-2 mb-6">
                <h1 className="text-xl">User Form</h1>
                <hr />
              </div>
            }
            name="Edit-user-account"
            customBtn={
              <div className="flex flex-col w-full lg:w-full md:flex-row gap-4 mt-6">
                <DialogClose asChild>
                  <Button
                    type="button"
                    className="text-black bg-secondary border border-primary w-1/2"
                  >
                    Cancel
                  </Button>
                </DialogClose>

                <Button
                  className="w-1/2"
                  type="submit"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? 'Updating User Details' : 'Update User'}
                </Button>
              </div>
            }
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

export default EditUserAccount
