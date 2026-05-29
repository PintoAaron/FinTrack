import { IPurchasingReport } from '@/@types/general.types'
import { fetchApi } from '@/actions/api'
import { Skeleton } from '@/components/ui/skeleton'
import { useQuery } from '@tanstack/react-query'
import Card from '@/components/shared/InfoCard'
import React from 'react'
import { MdInventory } from 'react-icons/md'

const PurchasingCards = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-purchasing-cards'],
    queryFn: () => {
      const res = fetchApi<IPurchasingReport>({
        url: 'reports/purchase',
        method: 'GET',
      })
      return res
    },
  })

  if (isLoading) {
    return (
      <div className="flex bg-gray-100 px-4 justify-start gap-6 py-5">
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
            name="NEW PURCHASE REQUEST"
            count={String(data?.total_purchase_requests)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="QUOTATIONS REQUESTED"
            count={String(data?.quotations_requested)}
            icon={<MdInventory size={25} color="white" />}
            href="/purchasing/quotation"
          />
          <Card
            name="PURCHASE ORDERS"
            count={String(data?.purchase_orders)}
            icon={<MdInventory size={25} color="white" />}
            href="/purchasing/purchase-orders"
          />
          <Card
            name="PENDING PURCHASE REQUEST"
            count={String(data?.pending_purchase_requests)}
            icon={<MdInventory size={25} color="white" />}
            href="/purchasing/#"
          />
          <Card
            name="CLOSED PURCHASE REQUEST"
            count={String(data?.closed_purchase_requests)}
            icon={<MdInventory size={25} color="white" />}
            href="/purchasing/#"
          />
          <Card
            name="TOTAL PURCHASE REQUEST"
            count={String(data?.total_purchase_requests)}
            icon={<MdInventory size={25} color="white" />}
          />
        </>
      ) : null}
    </div>
  )
}

export default PurchasingCards
