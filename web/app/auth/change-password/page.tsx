'use client'
import React from 'react'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { changePasswordSchema } from '@/validation/auth.schema'
import { changePasswordFields } from '@/utils/constants/@auth.data'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { fetchApi } from '@/actions/api'

export default function ChangePassword() {
  const router = useRouter()
  const { isPending, mutate } = useMutation({
    mutationKey: ['change-password'],
    mutationFn: async (data: unknown) => {
      const response = fetchApi({
        url: 'change_password',
        body: JSON.stringify(data),
      })
      toast.promise(response, {
        success: 'Password Changed Successfully',
        loading: 'Updating password...',
        error: 'Something went wrong; Please check your network and try again',
      })
      return response
    },
    onError: (error) => {
      let errorMessage = 'Oops!! This is on us; Hang tight☹️'

      if (error instanceof Error) {
        errorMessage = error.message
      }
      toast.error(errorMessage)
    },
    onSuccess: () => {
      localStorage.clear()
      router.replace('/login')
    },
  })

  const onSubmit = (data: { old_password: string; new_password: string }) => {
    mutate(data)
  }

  return (
    <FormFieldTemplate<typeof changePasswordSchema>
      title={
        <div className="flex flex-col gap-2 mb-10">
          <h2 className="text-2xl font-bold">Change Password</h2>
          {/* <p className="text-sm opacity-60 text-gray-600">
            Enter and confirm your new password. 
          </p> */}
          <p className="text-sm opacity-60 text-gray-600">
            Password should contain at least 1 Uppercase, 1 Special Character
            and should not be less than 8 characters
          </p>
        </div>
      }
      schema={changePasswordSchema}
      submitBtnText="Change Password"
      defaultValues={{
        old_password: '',
        new_password: '',
        confirm_password: '',
      }}
      fields={changePasswordFields}
      name="change-password-form"
      onSubmit={onSubmit}
      isLoading={isPending}
    />
  )
}
