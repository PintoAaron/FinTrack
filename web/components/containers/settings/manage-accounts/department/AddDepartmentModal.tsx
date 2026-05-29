'use client'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogClose,
  DialogTitle,
} from '@/components/ui/dialog'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { addDepartmentSchema } from '@/validation/department.schema'
import { addDepartmentFields } from '@/utils/constants/@department.data'
import { AddDepartmentType } from '@/@types/department.types'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'
import { ApiError, IDepartment } from '@/@types/general.types'
import { toast } from 'sonner'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { useRouter } from 'next/navigation'

const AddDepartment = () => {
  const queryClient = getQueryClient()
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const mutation = useMutation({
    mutationKey: ['addDepartment'],
    mutationFn: async (values: AddDepartmentType) => {
      try {
        const promiseFunc = fetchApi<IDepartment>({
          url: 'departments',
          method: 'POST',
          body: JSON.stringify(values),
        })
        toast.promise(promiseFunc, {
          loading: 'Adding Department...',
          success: 'Department Added Successfully',
          error: 'Failed to add department',
        })
        setOpen(false)
        const res = await promiseFunc
        return res
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to add department')
        throw error
      }
    },
    onSettled: () => {
      router.refresh()
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })

  const handleSubmit = (values: AddDepartmentType) => {
    mutation.mutate(values)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <Button>Add Department</Button>
        </DialogTrigger>
        <DialogContent className="mt-10">
          <DialogTitle>Add Department</DialogTitle>
          <FormFieldTemplate<typeof addDepartmentSchema>
            schema={addDepartmentSchema}
            defaultValues={{ dept_name: '' }}
            onSubmit={handleSubmit}
            name="addDepartment"
            title=""
            className="w-full"
            fields={addDepartmentFields}
            customBtn={
              <div className="flex flex-col w-full lg:w-full md:flex-row gap-4 mt-6">
                <DialogClose asChild>
                  <Button
                    type="button"
                    className="text-black bg-secondary border border-primary w-1/2"
                  >
                    Cancel
                  </Button>
                </DialogClose>

                <Button
                  className="w-1/2"
                  type="submit"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? 'Adding Department' : 'Add Department'}
                </Button>
              </div>
            }
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

export default AddDepartment
