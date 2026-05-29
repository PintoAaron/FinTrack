'use client'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import React from 'react'
import { purchasingNewPurchaseColumns } from './columns'
import { PurchaseNewRequestData } from '@/@types/table.types'
import {
  addNewPurchaseItemSchema,
  purchaseNewItemSchema,
} from '@/validation/purchase.schema'
import {
  REQUEST_STATUS,
  PurchaseNewItemSchemaType,
} from '@/@types/general.types'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { purchaseNewItemAdditionFormFields } from '@/utils/constants/@purchase.data'
import { Check, Trash2 } from 'lucide-react'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import useAssets from '@/hooks/useAssets'
import useInventory from '@/hooks/useInventory'
import { useCurrentUser } from '@/hooks/use-current-user'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { AddNewPurchaseItemSchemaType } from '@/@types/purchase.types'

const CreatePurchaseRequest = () => {
  const router = useRouter()
  const queryClient = getQueryClient()
  const currentUser = useCurrentUser()
  const [tableData, insertTableData] = React.useState<PurchaseNewRequestData[]>(
    []
  )
  console.log('this page')
  const [purchaseItemsForms, setPurchaseItemsForm] = React.useState<
    {
      inventory_id: number
      quantity: number
      technical_specification: string
      asset_id: number
    }[]
  >([])

  const { getAssets } = useAssets({
    options: {
      allAssets: true,
    },
  })
  console.log('🚀 ~ CreatePurchaseRequest ~ getAssets:', getAssets)
  const { getAllInventories } = useInventory({
    options: {
      allInventories: true,
    },
  })

  const formFields = purchaseNewItemAdditionFormFields({
    assets: getAssets.data ?? [],
    inventories: getAllInventories.data ?? [],
  })

  const onNewItemSubmit = (data: AddNewPurchaseItemSchemaType) => {
    const inventory = data.inventory_name.split('||')
    const asset = data.asset_name.split('||')
    insertTableData((prev) => [
      ...prev,
      {
        asset_id: parseInt(asset[0]),
        asset_name: asset[1],
        inventory_id: parseInt(inventory[0]),
        inventory_name: inventory[1],
        part_number: '',
        quantity: data.quantity,
        technical_specification: data.technical_specification,
      },
    ])
    setPurchaseItemsForm((prev) => [
      ...prev,
      {
        inventory_id: Number(inventory[0]),
        quantity: data.quantity,
        asset_id: Number(asset[0]),
        technical_specification: data.technical_specification,
      },
    ])
  }

  const { handleSubmit, control, reset } = useForm<PurchaseNewItemSchemaType>({
    resolver: zodResolver(purchaseNewItemSchema),
    defaultValues: {
      description: '',
    },
  })

  const handleClearAll = () => {
    insertTableData([])

    reset({
      description: '',
    })
  }

  const mutation = useMutation({
    mutationKey: ['creating-new-purhcase-request'],
    mutationFn: async (data: {
      user_id: number
      items: {
        inventory_id: number
        quantity: number
        asset_id: number
        technical_specification: string
      }[]
      description: string
      status: REQUEST_STATUS
    }) => {
      try {
        const response = await fetchApi<any>({
          url: 'purchase',
          method: 'POST',
          body: JSON.stringify(data),
        })
        toast.promise(Promise.resolve(response), {
          loading: 'Creating purchase request...',
          success: 'Purchase request created successfully',
          error: 'Oops!!, looks like a technical issue',
        })
        return response
      } catch (error: any) {
        toast.error(error.message || 'Failed to add purchase request')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase'] })
    },
    onSuccess: () => {
      router.refresh()
      router.push('/purchasing')
    },
  })

  const onSubmit: SubmitHandler<PurchaseNewItemSchemaType> = (data) => {
    mutation.mutate({
      user_id: currentUser?.id ?? 0,
      description: data.description,
      items: purchaseItemsForms,
      status: REQUEST_STATUS.NEW,
    })
  }
  return (
    <div>
      <form id="add-purchase" onSubmit={handleSubmit(onSubmit)}>
        <h2 className="uppercase text-xl opacity-20 mt-5">Basic details</h2>
        <Separator className="my-2" />
        <div className="flex flex-col gap-5 mt-2">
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
        <h2 className="uppercase text-xl opacity-20 mt-5">Purchase Items</h2>
        <Separator className="my-2" />
        <DataTable
          includePagination={false}
          columns={purchasingNewPurchaseColumns}
          data={tableData}
          emptyDataMessage="No item has been added yet."
        />
      </div>

      <FormFieldTemplate<typeof addNewPurchaseItemSchema>
        title=""
        defaultValues={{
          inventory_name: '',
          quantity: 0,
          technical_specification: '',
          asset_name: '',
        }}
        fields={formFields}
        name="add-new-item"
        className="flex mt-5"
        fieldClassName="grid grid-cols-4 gap-4 flex-grow"
        schema={addNewPurchaseItemSchema}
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
        <Button form="add-purchase">Submit</Button>
      </div>
    </div>
  )
}

export default CreatePurchaseRequest
