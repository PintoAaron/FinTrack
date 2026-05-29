import React from 'react'
import { MdInventory } from 'react-icons/md'
import Card from '@/components/shared/InfoCard'
import { Skeleton } from '@/components/ui/skeleton'
import { IInventoryReport } from '@/@types/inventory.types'

const InventoryCards = ({
  data,
  isLoading,
}: {
  data: IInventoryReport | undefined
  isLoading: boolean
}) => {
  if (isLoading) {
    return (
      <div className="flex px-4 justify-start gap-6">
        <Skeleton className=" w-1/4 h-[100px] rounded-lg bg-white" />
        <Skeleton className=" w-1/4 h-[100px] rounded-lg bg-white" />
        <Skeleton className=" w-1/4 h-[100px] rounded-lg bg-white" />
        <Skeleton className=" w-1/4 h-[100px] rounded-lg bg-white" />
      </div>
    )
  }

  return (
    <div className="flex px-4 justify-start items-center gap-4 overflow-x-scroll py-4">
      {data ? (
        <>
          <Card
            name="total inventroy"
            count={String(data.total_inventory)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="requested inventory"
            count={String(data.total_requested_inventory)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="categories"
            count={String(data.total_inventory_category)}
            icon={<MdInventory size={25} color="white" />}
            href="/inventory/view-inventory-categories"
          />
          <Card
            name="low stock"
            count={String(data.low_stock_inventory)}
            icon={<MdInventory size={25} color="white" />}
          />
        </>
      ) : null}
    </div>
  )
}

export default InventoryCards
