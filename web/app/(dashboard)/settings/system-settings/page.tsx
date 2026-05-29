'use client'
import React, { useEffect } from 'react'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { changePasswordSchema } from '@/validation/auth.schema'
import { changePasswordFields } from '@/utils/constants/@auth.data'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logout } from '@/actions/auth.actions'
import { fetchApi } from '@/utils/lib/fetch-client'
import { ApiError } from '@/@types/general.types'
import { useCurrentUser } from '@/hooks/use-current-user'

export default function SystemSettings() {
  const user = useCurrentUser()
  const { isPending, mutate } = useMutation({
    mutationKey: ['change-password'],
    mutationFn: async (data: unknown) => {
      try {
        const promiseFunc = fetchApi({
          url: 'change_password',
          body: JSON.stringify(data),
        })
        toast.promise(promiseFunc, {
          success: 'Password Changed Successfully',
          loading: 'Updating your password...',
          error: 'Check your network and try again',
        })
        const response = await promiseFunc
        return response
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to change password')
      }
    },
    onSuccess: () => {
      logout()
    },
  })

  const onSubmit = (data: { old_password: string; new_password: string }) => {
    mutate(data)
  }

  useEffect(() => {
    if (!user?.is_verified) {
      toast.info('Please change your password')
    }
  }, [user])

  return (
    <div className="h-full flex flex-col w-full justify-center items-center ">
      <FormFieldTemplate<typeof changePasswordSchema>
        title={
          <div className="flex flex-col gap-2 mb-10">
            <h2 className="text-2xl font-bold">Change Password</h2>
            <p className="text-sm opacity-60 text-gray-600">
              Enter and confirm your new password
            </p>
          </div>
        }
        schema={changePasswordSchema}
        mode="onChange"
        submitBtnText="Change Password"
        defaultValues={{
          old_password: '',
          new_password: '',
          confirm_password: '',
        }}
        fields={changePasswordFields}
        name="change-password-form"
        onSubmit={onSubmit}
        className="lg:w-[30%]"
        isLoading={isPending}
      />
    </div>
  )
}
