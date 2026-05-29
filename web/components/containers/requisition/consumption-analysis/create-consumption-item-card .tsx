import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ConsumptionPayload,
  IItem,
  RequisitionItems,
} from '@/@types/requisition.types'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'
import { toast } from 'sonner'
import { ApiError } from '@/@types/general.types'
import { getQueryClient } from '@/utils/providers/QueryProvider'

const CreateConsumptionItemCard = ({
  items,
  requestId,
}: {
  items: RequisitionItems[]
  requestId: number
}) => {
  const [hasPassedValidation, setValidation] = useState(false)
  const queryClient = getQueryClient()
  const consumptionToAdd = items.map<IItem>((item) => {
    return {
      inventory_id: item.inventory.id,
      quantity: item.quantity,
      quantity_used: 0,
    }
  })
  const [consumptionData, setConsumptionData] =
    useState<IItem[]>(consumptionToAdd)

  const handleInputChange = (
    index: number,
    value: string,
    quantity: number
  ) => {
    const parsedValue = parseInt(value, 10)

    if (isNaN(parsedValue) || parsedValue < 0 || parsedValue > quantity) {
      toast.error(`Please enter a value between 0 and ${quantity + 1}`)
      setValidation(false)
      return
    }
    setValidation(true)

    setConsumptionData((prevData) => {
      const newData = [...prevData]
      newData[index] = {
        ...consumptionData[index],
        quantity_used: parseInt(value) || 0,
      }
      return newData
    })
  }

  const mutation = useMutation({
    mutationFn: async (data: ConsumptionPayload) => {
      try {
        const promiseFunc = fetchApi({
          url: `requisitions/${requestId}/consumption`,
          method: 'POST',
          body: JSON.stringify(data),
        })
        toast.promise(promiseFunc, {
          loading: 'Creating consumption sheet...',
          success: 'Consumption Sheet Added Successfully',
          error: 'Failed to add consumption sheet',
        })
        //  setOpen(false)
        const res = await promiseFunc
        return res
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to add department')
        throw error
      }
    },
    onSettled: async () => {
      queryClient.invalidateQueries({ queryKey: ['get-requisition-request'] })
    },
  })
  const handleSubmit = () => {
    mutation.mutateAsync({
      items: consumptionData,
    })
  }

  return (
    <form className="border p-4 text-sm border-gray-400 rounded-lg">
      <div className="grid grid-cols-3">
        <div>
          <p className="font-bold text-gray-400">Item Name</p>
        </div>
        <div>
          <p className="font-bold text-gray-400">Request Quantity</p>
        </div>
        <div>
          <p className="font-bold text-gray-400">Consumption</p>
        </div>
      </div>
      {items.map((item, index) => (
        <div key={item.asset.asset_id} className="grid grid-cols-3 mb-2">
          <span>{item.inventory.inventory_name}</span>
          <span>{item.quantity}</span>
          <Input
            type="number"
            onChange={(e) =>
              handleInputChange(index, e.target.value, item.quantity)
            }
            className="w-24"
          />
        </div>
      ))}
      <div className="flex items-end justify-between">
        <h3 className="text-xs font-semibold">
          {new Date().toLocaleDateString()}
        </h3>
        <Button
          disabled={!hasPassedValidation}
          onClick={(e) => {
            e.preventDefault()
            handleSubmit()
          }}
          className=""
        >
          Submit
        </Button>
      </div>
    </form>
  )
}

export default CreateConsumptionItemCard
