import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ConsumptionGroup, IItem } from '@/@types/requisition.types'
import { toast } from 'sonner'
import { ScrollArea } from '@/components/ui/scroll-area'
import useConsumption from '@/hooks/useConsumption'

const ConsumptionItemCard = ({
  consumptions,
  requestId,
}: {
  consumptions: ConsumptionGroup[]
  requestId: number
}) => {
  const { mutationForEditingConsumption, addNewSheet } = useConsumption()
  const [consumptionData, setConsumptionData] = useState<ConsumptionGroup[]>(
    [...consumptions].reverse()
  )
  const consumptionSheetToUse = [...consumptions]
    .reverse()[0]
    .items.map<IItem>((item) => {
      return {
        id: item.id,
        inventory_id: item.inventory.id,
        quantity: item.quantity,
        quantity_used: 0,
      }
    })
  const [newConsumptionSheet, setNewConsumptionSheet] = useState<IItem[]>(
    consumptionSheetToUse
  )
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<ConsumptionGroup | null>(null)
  const [addSheet, setAddSheet] = useState(false)
  const [hasPassedValidation, setValidation] = useState(false)

  const handleEdit = (index: number) => {
    setEditingIndex(index)
    setEditForm({ ...consumptionData[index] })
  }

  const handleAddInputChange = (
    index: number,
    value: string,
    newQuantity: number
  ) => {
    const parsedValue = parseInt(value, 10)

    if (isNaN(parsedValue) || parsedValue < 0 || parsedValue > newQuantity) {
      toast.error(`Please enter a value between 0 and ${newQuantity + 1}`)
      setValidation(false)
      return
    }
    setValidation(true)

    setNewConsumptionSheet((prevData) => {
      const newData = [...prevData]
      newData[index] = {
        ...newConsumptionSheet[index],
        quantity: newQuantity,
        quantity_used: parseInt(value) || 0,
      }
      return newData
    })
  }

  const handleInputChange = (
    itemId: number,
    quantity: number,
    newQuantity: string
  ) => {
    const parsedValue = parseInt(newQuantity, 10)
    if (editForm) {
      if (isNaN(quantity) || quantity < 0 || quantity < parsedValue) {
        toast.error(
          `Consumed quantity cannot be more than it's quantity. Please enter a value between 0 and ${quantity + 1}`
        )
        setValidation(false)
        return
      }
      setValidation(true)

      const updatedItems = editForm.items.map((item) =>
        item.id === itemId
          ? { ...item, quantity_used: parseInt(newQuantity) || 0 }
          : item
      )
      setEditForm({ ...editForm, items: updatedItems })
    }
  }

  const handleSubmit = async () => {
    if (editForm && editingIndex !== null) {
      const updatedData = [...consumptionData]
      updatedData[editingIndex] = editForm
      setConsumptionData(updatedData)

      const data = editForm.items.map((item) => {
        return {
          id: item.id,
          inventory_id: item.inventory.id,
          quantity: item.quantity,
          quantity_used: item.quantity_used,
        }
      })

      mutationForEditingConsumption.mutateAsync({
        data: { items: data },
        consumptionId: editForm.id,
        requestId,
      })
      setEditingIndex(null)
    }
  }

  return (
    <ScrollArea className="max-h-[50rem]">
      <div className="flex flex-col gap-y-3">
        {/* Form for when a new sheet is requested */}
        {addSheet && (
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
            {consumptionData[0].items.map((item, index) => {
              const newQuantity = item.quantity - item.quantity_used
              return (
                <div key={index} className="grid grid-cols-3 mb-2">
                  <span>{item.inventory.inventory_name}</span>
                  <span>{newQuantity}</span>
                  <Input
                    type="number"
                    onChange={(e) =>
                      handleAddInputChange(index, e.target.value, newQuantity)
                    }
                    className="w-24"
                  />
                </div>
              )
            })}
            <div className="flex items-end justify-between">
              <h3 className="text-xs font-semibold">
                {new Date().toLocaleDateString()}
              </h3>
              <Button
                disabled={!hasPassedValidation}
                onClick={(e) => {
                  e.preventDefault()
                  addNewSheet({
                    data: { items: newConsumptionSheet },
                    requestId,
                  })
                }}
                className=""
              >
                Submit
              </Button>
            </div>
          </form>
        )}

        {/* Editing existing sheet */}
        <div className="flex flex-col gap-y-3">
          {consumptionData.map((group, index) => (
            <div
              key={group.created_at}
              className="border p-4 text-sm border-gray-400 rounded-lg"
            >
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
              <div className="">
                {editingIndex === index ? (
                  <div>
                    {editForm?.items.map((item) => {
                      return (
                        <div key={item.id} className="grid grid-cols-3 mb-2">
                          <span>{item.inventory.inventory_name}</span>
                          <span>{item.quantity}</span>
                          <Input
                            type="number"
                            value={item.quantity_used}
                            onChange={(e) => {
                              handleInputChange(
                                item.id,
                                item.quantity,
                                e.target.value
                              )
                            }}
                            className="w-24"
                          />
                        </div>
                      )
                    })}
                    <div className="flex items-end justify-between">
                      <h3 className="text-xs font-semibold">
                        {new Date(group.created_at).toLocaleDateString()}
                      </h3>
                      <Button
                        disabled={!hasPassedValidation}
                        onClick={handleSubmit}
                        className=""
                      >
                        Submit
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    {group.items.map((item) => (
                      <div key={item.inventory.id} className="grid grid-cols-3">
                        <span>{item.inventory.inventory_name}</span>
                        <span>{item.quantity}</span>
                        <span>{item.quantity_used}</span>
                      </div>
                    ))}
                    <div className="flex items-end justify-between">
                      <h3 className="text-xs font-semibold">
                        {new Date(group.created_at).toLocaleDateString()}
                      </h3>
                      {index === 0 ? (
                        <Button
                          onClick={() => handleEdit(index)}
                          variant="outline"
                          className=""
                        >
                          Edit
                        </Button>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="sticky bottom-0 bg-white flex gap-x-4 justify-end">
          <Button disabled={addSheet} variant={'destructive'}>
            Delete Sheet
          </Button>
          <Button disabled={addSheet} onClick={() => setAddSheet(true)}>
            Add Sheet
          </Button>
        </div>
      </div>
    </ScrollArea>
  )
}

export default ConsumptionItemCard
