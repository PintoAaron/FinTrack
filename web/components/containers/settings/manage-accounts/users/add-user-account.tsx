import { AddNewUserType } from '@/@types/general.types'
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { fetchApi } from '@/utils/lib/fetch-client'
import useDepartment from '@/hooks/useDepartment'
import useRole from '@/hooks/useRole'
import { UserFormFields } from '@/utils/constants/@user.data'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { createUserSchema } from '@/validation/user.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { FormFieldTemplateContext } from '@/components/shared/FormTemplateContext'

const AddUserAccount = () => {
  const router = useRouter()
  const queryClient = getQueryClient()
  const [open, setOpen] = useState(false)
  const { getAllDepartments } = useDepartment()
  const { getAllRoles } = useRole()

  const mutation = useMutation({
    mutationKey: ['add-user'],
    mutationFn: async (data: AddNewUserType) => {
      try {
        const promiseFunc = fetchApi({
          url: 'users',
          method: 'POST',
          body: JSON.stringify(data),
        })

        toast.promise(promiseFunc, {
          success: 'User Added successfully',
          loading: `Adding user details...`,
          error: 'Failed to Add User',
        })
        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to add user')
        throw error
      }
    },
    onSettled: () => {
      router.refresh()
      queryClient.invalidateQueries({ queryKey: ['user-accounts'] })
    },
    onSuccess: () => {
      form.reset({
        department_id: undefined,
        email: '',
        role_id: undefined,
        status: '',
        user_name: '',
        password: '',
      })
      setOpen(false)
      router.refresh()
      router.push('/settings/manage-accounts')
    },
  })

  const handleSubmit = async (data: AddNewUserType) => {
    try {
      mutation.mutateAsync(data)
    } catch (error) {
      console.error(error)
    }
  }

  const form = useForm<z.infer<typeof createUserSchema>>({
    mode: 'onChange',
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      department_id: '',
      role_id: '',
      email: '',
      user_name: '',
      status: 'Active',
      password: '123456789',
    },
  })

  const userForm = UserFormFields({
    role: getAllRoles.data ?? [],
    department: getAllDepartments.data ?? [],
  })
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <Button>Add New User</Button>
        </DialogTrigger>
        <DialogContent>
          <Form {...form}>
            <form name="form" onSubmit={form.handleSubmit(handleSubmit)}>
              <div>
                <FormFieldTemplateContext
                  name="user-form"
                  title={
                    <div className="text-textc py-2 mb-6">
                      <h1 className="text-xl">User Form</h1>
                      <hr />
                    </div>
                  }
                  form={form as any}
                  fieldClassName="grid grid-cols-1"
                  fields={userForm}
                />
              </div>

              <div className="flex space-x-1 mt-3">
                <Button
                  className="w-1/2"
                  type="submit"
                  disabled={mutation.isPending}
                >
                  Add Account
                </Button>

                <DialogClose asChild>
                  <div className=" w-1/2 text-black border border-primary bg-secondary hover:bg-primary/90 px-3 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
                    Cancel
                  </div>
                </DialogClose>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default AddUserAccount
