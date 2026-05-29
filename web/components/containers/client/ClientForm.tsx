'use client'
import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { fetchApi } from '@/utils/lib/fetch-client'
import { FormFieldTemplateContext } from '@/components/shared/FormTemplateContext'
import { Form } from '@/components/ui/form'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { AddNewClientType, IClientType } from '@/@types/general.types'
import {
  basicDetailsSectionFields,
  paymentInfoSectionFields,
} from '@/utils/constants/@client.data'
import { toast } from 'sonner'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import {
  clientSchema,
  basicDetailsSchema,
  paymentInfoSchema,
} from '@/validation/client.schema'

const ClientForm = ({
  formType = 'Add',
  formData,
}: {
  formType?: 'Edit' | 'Add'
  formData?: IClientType
}) => {
  const router = useRouter()
  const queryClient = getQueryClient()

  const mutation = useMutation({
    mutationKey: ['addClient'],
    mutationFn: async (data: AddNewClientType) => {
      try {
        const promiseFunc = fetchApi({
          url: `${formType === 'Add' ? 'clients' : `clients/${formData?.id}`}`,
          method: `${formType === 'Edit' ? 'PUT' : 'POST'}`,
          body: JSON.stringify(data),
        })

        toast.promise(promiseFunc, {
          success: `${formType === 'Edit' ? 'Client updated' : 'Client added'} successfully`,
          loading: `${formType}ing client...`,
          error: `${formType === 'Edit' ? 'Failed to update client' : 'Failed to add client'}. Please try again!`,
        })

        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to add client')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
    onSuccess: () => {
      router.refresh()
      router.push('/client')
    },
  })

  const handleSubmit = (data: AddNewClientType) => {
    mutation.mutateAsync(data)
  }

  const form = useForm<z.infer<typeof clientSchema>>({
    resolver: zodResolver(clientSchema),
    mode: 'onChange',
    defaultValues: {
      company_name: formData?.company_name ?? '',
      company_email: formData?.company_email ?? '',
      company_number: formData?.company_number ?? '',
      company_website: formData?.company_website ?? '',
      contact_person_name: formData?.contact_person_name ?? '',
      contact_person_number: formData?.contact_person_number ?? '',
      geographic_scope: formData?.geographic_scope ?? 'Local',
      bank_name: formData?.bank_name ?? '',
      bank_account_name: formData?.bank_account_name ?? '',
      bank_account_number: formData?.bank_account_number ?? '',
      payment_type: formData?.payment_type ?? 'Pay_As_You_Go',
    },
  })

  return (
    <div className="p-4">
      <Form {...form}>
        <form name="form" onSubmit={form.handleSubmit(handleSubmit)}>
          <div>
            <FormFieldTemplateContext<typeof basicDetailsSchema>
              name="basic-details-form"
              title={
                <div className="text-[#8898AA] py-2 mb-6">
                  <h1 className="text-xl uppercase">BASIC DETAILS</h1>
                  <hr />
                </div>
              }
              form={form as any}
              fieldClassName="grid grid-cols-2"
              fields={basicDetailsSectionFields}
            />
            <FormFieldTemplateContext<typeof paymentInfoSchema>
              name="purchase-info-form"
              title={
                <div className="text-[#8898AA] py-2 mt-7 mb-6">
                  <h1 className="text-xl uppercase">PAYMENT DETAILS</h1>
                  <hr />
                </div>
              }
              form={form as any}
              fieldClassName="grid grid-cols-2"
              fields={paymentInfoSectionFields}
            />

            <div className="flex flex-col md:flex-row gap-4 mt-6">
              <Link href="/client">
                <Button
                  disabled={mutation.isPending}
                  className="text-black bg-secondary shadow-custom"
                >
                  Back
                </Button>
              </Link>

              <Button type="submit" disabled={mutation.isPending}>
                {formType === 'Edit' ? 'Update Client Details' : 'Add Client'}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}

export default ClientForm
