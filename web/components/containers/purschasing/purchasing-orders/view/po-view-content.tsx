'use client'
import CardTemplate from '@/components/shared/CardTemplate'
import { DataTable } from '@/components/ui/data-table'
import { Separator } from '@/components/ui/separator'
import React, { useState } from 'react'
import { IPurchaseOrder, IPurchaseOrderItems } from '@/@types/purchase.types'
import {
  purchaseOrderShippingColumns,
  purchaseOrderViewColumns,
} from './columns'
import { useSelection } from '@/utils/contexts/selection-context'
import { Button } from '@/components/ui/button'
import Modal from '@/components/shared/Modal'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { DialogClose } from '@/components/ui/dialog'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { useMutation, useQuery } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'
import { toast } from 'sonner'
import { ApiError } from '@/@types/general.types'
import { purchaseOrderItemReceivedSchema } from '@/validation/purchase.schema'
import { purchaseOrderItemReceivedFormFields } from '@/utils/constants/@purchase.data'
import { useRouter } from 'next/navigation'

const PoViewContent = ({ tableData }: { tableData: IPurchaseOrder }) => {
  const { selectedRows, hasSelectedRows } = useSelection<IPurchaseOrderItems>()

  const { data } = useQuery({
    queryKey: ['purchase-order-item', tableData],
    queryFn: async () => {
      const response = fetchApi<IPurchaseOrder>({
        url: `orders/${tableData.id}`,
        method: 'GET',
      })
      return response
    },
  })

  const queryClient = getQueryClient()
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const mutation = useMutation({
    mutationFn: async (values: {
      id: number
      quantity_received: number
      inventory_id: number
    }) => {
      try {
        const promiseFunc = fetchApi({
          url: `orders/${tableData.id}`,
          method: 'PUT',
          body: JSON.stringify(values),
        })
        toast.promise(promiseFunc, {
          loading: 'loading...',
          success: 'Item updated succesffuly',
        })
        router.refresh()
        const res = await promiseFunc
        return res
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to update item')
        throw error
      }
    },
    onSuccess: () => setOpen(false),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-order-item'] })
    },
  })

  const handleSubmit = (values: { quantity: string }) => {
    const selectedItem = selectedRows[0]
    const quantityToReceive = parseInt(values.quantity)

    const data = {
      id: selectedItem.id,
      quantity_received: quantityToReceive,
      inventory_id: selectedItem.inventory.id,
    }
    mutation.mutate(data)
    router.refresh()
  }

  const isItemFullyReceived = (item: IPurchaseOrderItems) => {
    return item.quantity_received >= item.quantity
  }

  const shouldDisableReceiveButton = () => {
    if (!hasSelectedRows) return true
    return isItemFullyReceived(selectedRows[0])
  }

  return (
    <div className="flex items-start gap-4">
      <div className="w-[70%]">
        <div>
          <h2 className="uppercase text-xl opacity-20 mt-5">Basic details</h2>
          <Separator className="my-2" />
        </div>
        <div className="grid grid-cols-5 gap-5">
          <div>Supplier Name</div>
          <div className="col-span-4">
            {data?.supplier.company_name ?? tableData?.supplier.company_name}
          </div>

          <div>Email</div>
          <div className="col-span-4">{tableData?.supplier.company_email}</div>

          <div>Vendor Number</div>
          <div className="col-span-4">{tableData?.supplier.company_number}</div>
        </div>

        <DataTable
          includePagination={false}
          columns={purchaseOrderShippingColumns}
          data={[
            {
              delivery_date: data?.delivery_date ?? tableData.delivery_date,
              shipping_method:
                data?.shipping_method ?? tableData.shipping_method,
              shipping_terms: data?.shipping_terms ?? tableData.shipping_terms,
            },
          ]}
          emptyDataMessage="No item has been added yet."
        />

        <div className="mt-5">
          <Separator className="my-2" />
        </div>
        <div className="w-full flex items-center justify-end">
          {hasSelectedRows && (
            <Modal
              open={open}
              onOpenChange={() => setOpen(!open)}
              trigger={
                <Button disabled={shouldDisableReceiveButton()}>
                  {shouldDisableReceiveButton()
                    ? 'Fully Received'
                    : 'Items Received'}
                </Button>
              }
              title="Enter Quantity Received"
            >
              <div className="mb-4">
                <p className="text-sm text-muted-foreground">
                  Remaining to receive:{' '}
                  {selectedRows[0]?.quantity -
                    (selectedRows[0]?.quantity_received || 0)}
                </p>
              </div>
              <FormFieldTemplate<typeof purchaseOrderItemReceivedSchema>
                schema={purchaseOrderItemReceivedSchema}
                defaultValues={{ quantity: '0' }}
                onSubmit={handleSubmit}
                name="purchase-order-item-received"
                title={selectedRows[0].inventory.inventory_name}
                className="w-full"
                fields={purchaseOrderItemReceivedFormFields}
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
                      Submit
                    </Button>
                  </div>
                }
              />
            </Modal>
          )}
        </div>
        <DataTable
          includePagination={false}
          columns={purchaseOrderViewColumns}
          data={data?.items ?? tableData.items ?? []}
          emptyDataMessage="No item has been added yet."
          enableRowSelection
          enableMultiRowSelection={false}
        />
      </div>
      <div className="w-[30%] h-full mt-10 flex flex-col gap-10">
        <CardTemplate
          className="bg-info/10 max-w-full"
          title={'Received Waybill'}
          description={'No Quotations added'}
        />
      </div>
    </div>
  )
}

export default PoViewContent
