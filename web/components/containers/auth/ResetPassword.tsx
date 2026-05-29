'use client'
import { fetchApiWithFormData } from '@/actions/api'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { resetPasswordFields } from '@/utils/constants/@auth.data'
import { resetPasswordSchema } from '@/validation/auth.schema'
import { useMutation } from '@tanstack/react-query'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { Suspense } from 'react'
import { toast } from 'sonner'

const ResetPasswordPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPassword />
    </Suspense>
  )
}

const ResetPassword = () => {
  const token = useSearchParams().get('token')
  const router = useRouter()
  const { isPending, mutateAsync } = useMutation({
    mutationKey: ['reset-password'],
    mutationFn: async (data: FormData) => {
      const response = fetchApiWithFormData({
        url: 'reset-password',
        body: data,
      })
      toast.promise(response, {
        success: 'Password reset successful',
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
    onSuccess: (data) => {
      if (!data) {
        toast.error('Failed to reset password. Please try again')
        return
      }
      router.replace('/auth/login')
    },
  })

  const onSubmit = async (data: { password: string; confirm: string }) => {
    const formData = new FormData()
    formData.append('password', data.password)
    formData.append('confirm', data.confirm)
    formData.append('token', token as string)
    mutateAsync(formData)
  }
  return (
    <FormFieldTemplate<typeof resetPasswordSchema>
      title={
        <div className="flex flex-col gap-2 mb-10">
          <h2 className="text-2xl font-bold">Create a new password</h2>
          <p className="text-sm opacity-60 text-gray-600">
            Enter and confirm your new password
          </p>
        </div>
      }
      schema={resetPasswordSchema}
      submitBtnText="Create New Password"
      defaultValues={{
        confirm: '',
        password: '',
      }}
      fields={resetPasswordFields}
      name="reset-password-form"
      onSubmit={onSubmit}
      isLoading={isPending}
    />
  )
}

export default ResetPasswordPage
