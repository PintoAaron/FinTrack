'use client'
import { Button } from '@/components/ui/button'
import React, { useState } from 'react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Edit } from 'react-feather'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { addDepartmentSchema } from '@/validation/department.schema'
import { addDepartmentFields } from '@/utils/constants/@department.data'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { AddDepartmentType } from '@/@types/department.types'
import { IDepartment } from '@/@types/general.types'
import { toast } from 'sonner'

interface EditDepartmentProps {
  id: number
  departmentName: string
}

const EditDepartment: React.FC<EditDepartmentProps> = ({
  id,
  departmentName,
}) => {
  const [open, setOpen] = useState(false)
  const queryClient = getQueryClient()

  const editDepartment = async (values: AddDepartmentType) => {
    try {
      const promiseFunc = fetchApi<IDepartment>({
        url: `departments/${id}`,
        method: 'PUT',
        body: JSON.stringify(values),
      })
      toast.promise(promiseFunc, {
        loading: 'Updating Department...',
        success: 'Department updated successfully',
        error: 'Failed to update department',
      })
      setOpen(false)
      const res = await promiseFunc
      return res
    } catch (error: any) {
      toast.error(error.message || 'Failed to update department')
      throw error
    }
  }

  const mutation = useMutation({
    mutationKey: ['addDepartment'],
    mutationFn: async (data: AddDepartmentType) => editDepartment(data),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['departmentName'] })
    },
  })

  const handleSubmit = (values: AddDepartmentType) => {
    mutation.mutate(values)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <Edit height="15px" width="15px" color="#002161" />
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Edit Department</DialogTitle>
          <FormFieldTemplate<typeof addDepartmentSchema>
            schema={addDepartmentSchema}
            defaultValues={{ dept_name: departmentName ?? '' }}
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
                  {mutation.isPending
                    ? 'Updating Department'
                    : 'Update Department'}
                </Button>
              </div>
            }
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

export default EditDepartment
