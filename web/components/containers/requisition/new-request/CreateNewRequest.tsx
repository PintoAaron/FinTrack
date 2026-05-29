'use client'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import React from 'react'
import { requistionNewRequestColumns } from './columns'
import { RequisitionNewRequestData } from '@/@types/table.types'
import {
  addNewItemSchema,
  requisitionNewItemSchema,
} from '@/validation/requisition.schema'
import {
  REQUEST_STATUS,
  RequisitionNewItemSchemaType,
} from '@/@types/general.types'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { requisitionNewItemAdditionFormFields } from '@/utils/constants/@requisition.data'
import { Check, Trash2 } from 'lucide-react'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import useStorage from '@/hooks/useStorage'
import useAssets from '@/hooks/useAssets'
import useInventory from '@/hooks/useInventory'
import { useCurrentUser } from '@/hooks/use-current-user'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { ICreateRequisition } from '@/@types/requisition.types'
import { getQueryClient } from '@/utils/providers/QueryProvider'

const CreateNewRequest = () => {
  const router = useRouter()
  const queryClient = getQueryClient()
  const currentUser = useCurrentUser()
  const [tableData, insertTableData] = React.useState<
    RequisitionNewRequestData[]
  >([])
  const [requisitionItemsForms, setRequisitionItemsForm] = React.useState<
    {
      inventory_id: number
      quantity: number
      technical_specification: string
      asset_id: number
    }[]
  >([])

  const { getLocations } = useStorage()
  const { getAssets } = useAssets({
    options: {
      allAssets: true,
    },
  })
  const { getAllInventories } = useInventory({
    options: {
      allInventories: true,
    },
  })

  const formFields = requisitionNewItemAdditionFormFields({
    assets: getAssets.data ?? [],
    inventories: getAllInventories.data ?? [],
  })

  const onNewItemSubmit = (data: RequisitionNewRequestData) => {
    const inventory = data.inventory_id.split('||')
    const asset = data.asset_id.split('||')
    insertTableData((prev) => [
      ...prev,
      {
        inventory_id: inventory[1],
        quantity: data.quantity,
        technical_specification: data.technical_specification,
        asset_id: asset[1],
      },
    ])
    setRequisitionItemsForm((prev) => [
      ...prev,
      {
        inventory_id: Number(inventory[0]),
        quantity: data.quantity,
        technical_specification: data.technical_specification,
        asset_id: Number(asset[0]),
      },
    ])
  }

  const handleClearAll = () => {
    insertTableData([])

    reset({
      destination: '',
      description: '',
    })
  }

  const { handleSubmit, control, reset } =
    useForm<RequisitionNewItemSchemaType>({
      resolver: zodResolver(requisitionNewItemSchema),
      defaultValues: {
        destination: '',
        description: '',
      },
    })

  const mutation = useMutation({
    mutationKey: ['creating-new-requisition-request'],
    mutationFn: async (data: ICreateRequisition) => {
      try {
        const promiseFunc = fetchApi({
          url: 'requisitions',
          method: 'POST',
          body: JSON.stringify(data),
        })
        toast.promise(promiseFunc, {
          loading: 'Creating request...',
          success: 'Request Created successfully',
          error: 'Failed to Create Request',
        })
        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to create request')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['requisition'] })
    },
    onSuccess: () => {
      router.refresh()
      router.push('/requisition')
    },
  })

  const onSubmit: SubmitHandler<RequisitionNewItemSchemaType> = (data) => {
    console.log({
      user_id: currentUser?.id,
      ...data,
      items: requisitionItemsForms,
      status: REQUEST_STATUS.NEW,
    })
    mutation.mutateAsync({
      description: data.description,
      destination_id: Number(data.destination),
      items: requisitionItemsForms,
      status: REQUEST_STATUS.NEW,
    })
  }

  return (
    <div>
      <form id="add-requisition" onSubmit={handleSubmit(onSubmit)}>
        <h2 className="uppercase text-xl opacity-20 mt-5">Basic details</h2>
        <Separator className="my-2" />
        <div className="flex flex-col gap-5 mt-2">
          <div className="lg:w-[50%] flex flex-col gap-3">
            <Label className="font-semibold opacity-60" htmlFor="destination">
              Destination
            </Label>
            <Controller
              control={control}
              name="destination"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  name={field.name}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {getLocations.data?.map((value, index) => {
                      return (
                        <SelectItem key={index} value={String(value.id)}>
                          {value.name}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="flex flex-col gap-3">
            <Label className="font-semibold opacity-60" htmlFor="description">
              Request description
            </Label>
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <Textarea {...field} placeholder="Max. 250 characters" />
              )}
            />
          </div>
        </div>
      </form>

      <div>
        <h2 className="uppercase text-xl opacity-20 mt-5">Requisition Items</h2>
        <Separator className="my-2" />
        <DataTable
          includePagination={false}
          columns={requistionNewRequestColumns}
          data={tableData}
          emptyDataMessage="No item has been added yet."
        />
      </div>

      <FormFieldTemplate<typeof addNewItemSchema>
        title=""
        defaultValues={{
          inventory_id: '',
          quantity: 0,
          technical_specification: '',
          asset_id: '',
        }}
        fields={formFields}
        name="add-new-item"
        className="flex mt-5"
        fieldClassName="grid grid-cols-4 gap-4 flex-grow"
        schema={addNewItemSchema}
        onSubmit={onNewItemSubmit}
        resetFormAfterSubmit={true}
        onReset={() => {
          console.log('Form has been reset')
        }}
        customBtn={
          <div className="flex items-center gap-2 w-[10%] justify-center">
            <button type="submit">
              <Check size={'20px'} />
            </button>
            <button type="reset">
              <Trash2 size={'20px'} />
            </button>
          </div>
        }
      />

      <div className="flex items-center gap-3 mt-6">
        <Button onClick={handleClearAll} variant={'outline'}>
          Clear
        </Button>
        <Button form="add-requisition">Submit</Button>
      </div>
    </div>
  )
}

export default CreateNewRequest
