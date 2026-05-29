'use client'
import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { SimpleDateField } from '@/components/ui/datefield'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormLabel } from '@/components/ui/form'
import { useAccountSettings } from '@/hooks/useAccountSettings'
import { AccountSettingsType } from '@/@types/general.types'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { accountSettingsSchema } from '@/validation/account.schema'

const AcctGeneral = () => {
  const queryClient = getQueryClient()
  const { settings, isLoading } = useAccountSettings()

  const form = useForm<AccountSettingsType>({
    resolver: zodResolver(accountSettingsSchema),
    defaultValues: {
      fiscal_year_start: settings?.fiscal_year_start || '',
      fiscal_year_end: settings?.fiscal_year_end || '',
      currency: settings?.currency || 'GHS',
    },
  })

  React.useEffect(() => {
    if (settings) {
      form.reset({
        fiscal_year_start: settings.fiscal_year_start,
        fiscal_year_end: settings.fiscal_year_end,
        currency: settings.currency,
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
          loading: 'Updating settings...',
          success: 'Settings updated successfully',
        })

        return await promiseFunc
      } catch (error) {
        toast.error('Failed to update settings')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['account-settings'] })
    },
  })

  const onSubmit = async (data: AccountSettingsType) => {
    try {
      await mutation.mutateAsync({
        fiscal_year_start: data.fiscal_year_start,
        fiscal_year_end: data.fiscal_year_end,
        currency: data.currency,
      })
    } catch (error) {
      console.error('Error updating settings:', error)
    }
  }

  if (isLoading) {
    return <div className="p-4">Loading...</div>
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-2">
        <div className="flex items-center space-x-5 justify-end w-full">
          <FormLabel>Start Year</FormLabel>
          <div className="w-50">
            <FormField
              control={form.control}
              name="fiscal_year_start"
              render={({ field }) => (
                <FormControl>
                  <SimpleDateField
                    datePlaceholder="Select Fiscal Year"
                    showDaysAfterToday
                    field={field}
                  />
                </FormControl>
              )}
            />
          </div>

          <FormLabel>End Year</FormLabel>
          <div className="w-50">
            <FormField
              control={form.control}
              name="fiscal_year_end"
              render={({ field }) => (
                <FormControl>
                  <SimpleDateField
                    datePlaceholder="Select Fiscal Year"
                    showDaysAfterToday
                    field={field}
                  />
                </FormControl>
              )}
            />
          </div>
        </div>
        <hr />
        <div className="flex items-center justify-between w-full">
          <FormLabel>Base Currency</FormLabel>
          <div className="w-50">
            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormControl>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    name={field.name}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GHS">GHS</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
              )}
            />
          </div>
        </div>
        <hr />
        <div className="flex py-2 justify-start w-full">
          <Button
            disabled={mutation.isPending}
            type="submit"
            className="px-4 py-2"
          >
            {mutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

export default AcctGeneral
