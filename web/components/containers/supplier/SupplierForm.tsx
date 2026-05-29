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
import {
  basicDetailsSchema,
  paymentInfoSchema,
  supplierSchema,
} from '@/validation/supplier.schema'
import { useMutation } from '@tanstack/react-query'
import { AddNewSupplierType, ISupplierType } from '@/@types/general.types'
import {
  basicDetailsSectionFields,
  paymentInfoSectionFields,
} from '@/utils/constants/@supplier.data'
import { toast } from 'sonner'
import { getQueryClient } from '@/utils/providers/QueryProvider'

const SupplierForm = ({
  formType = 'Add',
  formData,
}: {
  formType?: 'Edit' | 'Add'
  formData?: ISupplierType
}) => {
  const router = useRouter()
  const queryClient = getQueryClient()

  const mutation = useMutation({
    mutationKey: ['addSupplier'],
    mutationFn: async (data: AddNewSupplierType) => {
      try {
        const promiseFunc = fetchApi({
          url: `${formType === 'Add' ? 'suppliers' : `suppliers/${formData?.id}`}`,
          method: `${formType === 'Edit' ? 'PUT' : 'POST'}`,
          body: JSON.stringify(data),
        })

        toast.promise(promiseFunc, {
          success: `${formType === 'Edit' ? 'Supplier updated' : 'Supplier added'} successfully`,
          loading: `${formType}ing supplier...`,
          error: `${formType === 'Edit' ? 'Failed to update supplier' : 'Failed to add supplier'}. Please try again!`,
        })

        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to add supplier')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] })
    },
    onSuccess: () => {
      router.refresh()
      router.push('/supplier')
    },
  })

  const handleSubmit = (data: AddNewSupplierType) => {
    mutation.mutateAsync(data)
  }

  const form = useForm<z.infer<typeof supplierSchema>>({
    resolver: zodResolver(supplierSchema),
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
                  <h1 className="text-xl uppercase">pAYMENT DETAILS</h1>
                  <hr />
                </div>
              }
              form={form as any}
              fieldClassName="grid grid-cols-2"
              fields={paymentInfoSectionFields}
            />

            <div className="flex flex-col md:flex-row gap-4 mt-6">
              <Link href="/supplier">
                <Button
                  disabled={mutation.isPending}
                  className="text-black bg-secondary shadow-custom"
                >
                  Back
                </Button>
              </Link>

              <Button type="submit" disabled={mutation.isPending}>
                {formType === 'Edit'
                  ? 'Update Supplier Details'
                  : 'Add Supplier'}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}

export default SupplierForm
