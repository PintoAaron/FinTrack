import React from 'react'
import { MdInventory } from 'react-icons/md'
import Card from '@/components/shared/InfoCard'
import { Skeleton } from '@/components/ui/skeleton'
import { useQuery } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'

interface IResponse {
  total_paid_invoices: number
  total_partially_paid_invoices: number
  total_unpaid_invoices: number
}

const ReceivableCards = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['receivables-card'],
    queryFn: async () => {
      const response = fetchApi<IResponse>({
        url: `reports/account_receivable`,
        method: 'GET',
      })
      return response
    },
  })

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
            name="All Invoice"
            count={String(
              data.total_paid_invoices +
                data.total_partially_paid_invoices +
                data.total_unpaid_invoices
            )}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="Not Paid"
            count={String(data.total_unpaid_invoices)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="Fully Paid"
            count={String(data.total_paid_invoices)}
            icon={<MdInventory size={25} color="white" />}
            href="#"
          />
          <Card
            name="Partial Payment"
            count={String(data.total_partially_paid_invoices)}
            icon={<MdInventory size={25} color="white" />}
            href="#"
          />
        </>
      ) : null}
    </div>
  )
}

export default ReceivableCards
