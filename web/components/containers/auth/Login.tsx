'use client'
import React, { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { loginFormFields } from '@/utils/constants/@auth.data'
import { loginSchema } from '@/validation/auth.schema'
import { useSearchParams } from 'next/navigation'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import Link from 'next/link'
import { z } from 'zod'
import { login } from '@/actions/auth.actions'
import { LoginSchema } from '@/@types/auth.types'
import { FormError } from '@/components/ui/form-error'

export default function LoginPage() {
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl')

  const [error, setError] = useState<string | undefined>('')
  const [isPending, startTransition] = useTransition()

  const onSubmit = (values: z.infer<typeof LoginSchema>) => {
    setError('')

    startTransition(() => {
      login(values, callbackUrl)
        .then((data) => {
          if (data?.error) {
            setError(data.error)
            toast.error(data.error)
          }
          if (data?.success) {
            toast.success(data.success)
          }
        })
        .catch(() => setError('Something went wrong'))
    })
  }

  return (
    <>
      <FormFieldTemplate<typeof loginSchema>
        title={
          <div className="text-left">
            <h2 className="text-3xl font-bold mb-2">Sign in</h2>
            <p className="text-sm text-gray-600 mb-6">
              Enter your email and password to sign in
            </p>
          </div>
        }
        defaultValues={{
          email: '',
          password: '',
          remember: false,
        }}
        className="gap-4 flex flex-col"
        fields={loginFormFields}
        onSubmit={onSubmit}
        submitBtnText="Login"
        isLoading={isPending}
        name="login-form"
        schema={loginSchema}
      />
      <FormError message={error} />
      <div className="text-sm mt-5">
        <p>
          Have you forgotten your password?{' '}
          <Link
            href={'/auth/forgot-password'}
            className="text-primary underline font-bold"
          >
            Reset Password
          </Link>
        </p>
      </div>
    </>
  )
}
