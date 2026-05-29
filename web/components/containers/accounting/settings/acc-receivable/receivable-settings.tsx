'use client'
import React, { useState } from 'react'
import { Edit } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormLabel } from '@/components/ui/form'
import { useAccountSettings } from '@/hooks/useAccountSettings'
import { AccountSettingsType } from '@/@types/general.types'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { receivableSettingsSchema } from '@/validation/account.schema'

const ReceivableSettings = () => {
  const queryClient = getQueryClient()
  const { settings, isLoading } = useAccountSettings()
  const [isEditing, setIsEditing] = useState(false)

  const form = useForm<AccountSettingsType>({
    resolver: zodResolver(receivableSettingsSchema),
    defaultValues: {
      receivable_invoice_prefix: settings?.receivable_invoice_prefix || '',
    },
  })

  React.useEffect(() => {
    if (settings) {
      form.reset({
        receivable_invoice_prefix: settings.receivable_invoice_prefix,
      })
    }
  }, [settings, form])

  const mutation = useMutation({
    mutationFn: async (data: Partial<AccountSettingsType>) => {
      try {
        const promiseFunc = fetchApi({
          url: 'account-settings',
          method: 'PATCH',
          body: JSON.stringify(data),
        })

        toast.promise(promiseFunc, {
          loading: 'Updating prefix...',
          success: 'Prefix updated successfully',
          error: 'Failed to update prefix',
        })
        return await promiseFunc
      } catch (error: any) {
        toast.error(error.message || 'Failed to update prefix')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['account-settings'] })
    },
    onSuccess: () => {
      setIsEditing(false)
    },
  })

  const handleSaveClick = async (data: AccountSettingsType) => {
    try {
      await mutation.mutateAsync({
        receivable_invoice_prefix: data.receivable_invoice_prefix,
      })
    } catch (error) {
      console.error('Error updating prefix:', error)
    }
  }

  const handleBackClick = () => {
    setIsEditing(false)
    form.reset({
      receivable_invoice_prefix: settings?.receivable_invoice_prefix,
    })
  }

  if (isLoading) {
    return <div className="p-4">Loading...</div>
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSaveClick)}
        className="w-full p-4 space-y-2"
      >
        <div className="flex items-center justify-between w-full">
          <FormLabel>Invoicing Prefix</FormLabel>
          <div className="flex items-center space-x-2 w-7/10">
            <FormField
              control={form.control}
              name="receivable_invoice_prefix"
              render={({ field }) => (
                <FormControl>
                  {isEditing ? (
                    <Input type="text" {...field} className="w-full" />
                  ) : (
                    <p className="font-semibold">
                      {field.value || 'No information'}
                    </p>
                  )}
                </FormControl>
              )}
            />
            <Edit
              className="cursor-pointer"
              onClick={() => setIsEditing(true)}
              size={20}
            />
          </div>
        </div>
        {isEditing && (
          <div className="py-2 flex justify-end w-full space-x-2">
            <Button
              type="button"
              onClick={handleBackClick}
              className="text-black bg-secondary border border-primary"
              disabled={mutation.isPending}
            >
              Back
            </Button>
            <Button
              type="submit"
              className="px-4 py-2"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        )}
      </form>
    </Form>
  )
}

export default ReceivableSettings
