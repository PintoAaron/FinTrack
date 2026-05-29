'use client'
import { AddNewStorageType, StorageType } from '@/@types/general.types'
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogTrigger,
} from '@/components/ui/dialog'
import { fetchApi } from '@/utils/lib/fetch-client'
import { Button } from '@/components/ui/button'
import { FormFieldTemplateContext } from '@/components/shared/FormTemplateContext'
import { useForm } from 'react-hook-form'
import { Form } from '@/components/ui/form'
import { StorageFields } from '@/utils/constants/@storage.data'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { storageSchema } from '@/validation/storage.schema'
import { useMutation } from '@tanstack/react-query'
import React, { useState } from 'react'
import { toast } from 'sonner'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const AddStorage = () => {
  const queryClient = getQueryClient()
  const [open, setOpen] = useState(false)

  const form = useForm<z.infer<typeof storageSchema>>({
    resolver: zodResolver(storageSchema),
    mode: 'onChange',
    defaultValues: {
      location: '',
      name: '',
      storage_type: 'Warehouse',
      town: '',
    },
  })

  const addStorage = async (values: AddNewStorageType) => {
    try {
      const promiseFunc = fetchApi<StorageType>({
        url: 'storages',
        method: 'POST',
        body: JSON.stringify(values),
      })
      toast.promise(promiseFunc, {
        loading: 'Adding Storage...',
        success: 'Storage added successfully',
        error: 'Failed to add storage',
      })
      const res = await promiseFunc
      return res
    } catch (error: any) {
      toast.error(error.message || 'Failed to add storage')
      throw error
    }
  }

  const mutation = useMutation({
    mutationKey: ['addStorage'],
    mutationFn: addStorage,
    onSuccess: () => {
      form.reset()
      setOpen(false)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['allStorages'] })
    },
  })

  const handleSubmit = (values: AddNewStorageType) => {
    mutation.mutate(values)
  }

  const storageField = StorageFields()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button>Add Storage</Button>
      </DialogTrigger>
      <DialogContent>
        <Form {...form}>
          <form name="form" onSubmit={form.handleSubmit(handleSubmit)}>
            <div>
              <FormFieldTemplateContext<typeof storageSchema>
                name="basic-details-form"
                title={
                  <div className="text-textc py-2 mb-6">
                    <h1 className="text-xl uppercase">ADD STORAGE</h1>
                  </div>
                }
                form={form as any}
                fieldClassName="grid grid-cols-1"
                fields={storageField}
              />

              <div className="flex flex-col w-full lg:w-full md:flex-row gap-4 mt-6">
                <DialogClose asChild>
                  <Button className="text-black bg-secondary border border-primary w-1/2">
                    Cancel
                  </Button>
                </DialogClose>

                <Button
                  className="w-1/2"
                  type="submit"
                  disabled={mutation.isPending}
                >
                  Add Storage
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default AddStorage
