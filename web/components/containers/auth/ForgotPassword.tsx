'use client'
import React from 'react'
import { FormFieldTemplate } from '../../shared/FormTemplate'
import { forgotPasswordSchema } from '@/validation/auth.schema'
import { forgotPasswordFields } from '@/utils/constants/@auth.data'
import { User } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { fetchApi } from '@/actions/api'

export default function ForgotPassword() {
  const { isPending, mutate } = useMutation({
    mutationKey: ['forgot-password'],
    mutationFn: async (data: unknown) => {
      const response = fetchApi({
        url: 'forgot-password',
        body: JSON.stringify(data),
      })
      toast.promise(response, {
        success: 'Reset link sent to your email',
        loading: 'loading...',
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
  })

  const onSubmit = (data: { email: string }) => {
    mutate(data)
  }

  return (
    <FormFieldTemplate<typeof forgotPasswordSchema>
      title={
        <div className="flex gap-2 mb-10">
          <User className="h-14 w-14 text-white bg-primary rounded-xl p-2" />
          <div>
            <h2 className="text-2xl font-bold">Can&apos;t log in?</h2>
            <p className="text-sm opacity-60 text-gray-600">
              Restore access to your account
            </p>
          </div>
        </div>
      }
      schema={forgotPasswordSchema}
      submitBtnText="Reset Password"
      defaultValues={{
        email: '',
      }}
      fields={forgotPasswordFields}
      name="forgot-password"
      onSubmit={onSubmit}
      isLoading={isPending}
    />
  )
}
