'use client'
import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Edit } from 'react-feather'
import { Button } from '@/components/ui/button'
import { storageSchema } from '@/validation/storage.schema'
import { FormFieldTemplateContext } from '@/components/shared/FormTemplateContext'
import { useForm } from 'react-hook-form'
import { Form } from '@/components/ui/form'
import { StorageFields } from '@/utils/constants/@storage.data'
import { StorageData } from '@/@types/table.types'
import { AddNewStorageType, StorageType } from '@/@types/general.types'
import { fetchApi } from '@/actions/api'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const EditStorage = ({ rowData }: { rowData: StorageData }) => {
  const [open, setOpen] = useState(false)
  const queryClient = getQueryClient()

  const form = useForm<z.infer<typeof storageSchema>>({
    resolver: zodResolver(storageSchema),
    mode: 'onChange',
    defaultValues: {
      location: rowData.location,
      name: rowData.name,
      storage_type: rowData.storage_type,
      town: rowData.town,
    },
  })

  const editStorage = async (values: AddNewStorageType) => {
    try {
      const promiseFunc = fetchApi<StorageType>({
        url: `storages/${rowData.id}`,
        method: 'PUT',
        body: JSON.stringify(values),
      })
      toast.promise(promiseFunc, {
        loading: 'Updating Storage...',
        success: 'Storage updated successfully',
      })
      const res = await promiseFunc
      return res
    } catch (error: any) {
      toast.error(error.message || 'Failed to update storage')
      throw error
    }
  }

  const mutation = useMutation({
    mutationKey: ['addStorage'],
    mutationFn: editStorage,
    onSuccess: () => {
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
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <Edit height="15px" width="15px" color="#002161" />
        </DialogTrigger>
        <DialogContent>
          <Form {...form}>
            <form name="form" onSubmit={form.handleSubmit(handleSubmit)}>
              <div>
                <FormFieldTemplateContext<typeof storageSchema>
                  name="basic-details-form"
                  title={
                    <div className="text-textc py-2 mb-6">
                      <h1 className="text-xl uppercase">EDIT STORAGE</h1>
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
                    Update Storage
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default EditStorage
