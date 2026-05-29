'use client'
import { IRequisitionReport } from '@/@types/general.types'
import { fetchApi } from '@/actions/api'
import { Skeleton } from '@/components/ui/skeleton'
import { useQuery } from '@tanstack/react-query'
import Card from '@/components/shared/InfoCard'
import React from 'react'
import { MdInventory } from 'react-icons/md'

const RequisitionCards = ({ permissions }: { permissions: boolean }) => {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-requisition-cards'],
    queryFn: () => {
      const res = fetchApi<IRequisitionReport>({
        url: 'reports/requisition',
        method: 'GET',
      })
      return res
    },
  })

  const isSuperior = permissions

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
            name="Approved requests"
            count={String(data?.approved_requests)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="closed requeest"
            count={String(data?.closed_requests)}
            icon={<MdInventory size={25} color="white" />}
          />

          {isSuperior ? (
            <Card
              name="Purchase Requests"
              count={String(data?.purchase_requests)}
              icon={<MdInventory size={25} color="white" />}
              href="/requisition/purchase-request"
            />
          ) : null}

          <Card
            name="returns"
            count={String(data?.returns)}
            icon={<MdInventory size={25} color="white" />}
            href="/requisition/returns"
          />
          <Card
            name="completed request"
            count={String(data?.completed_requests)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="new requests"
            count={String(data?.new_requests)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="pending requests"
            count={String(data?.pending_requests)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="rejected requests"
            count={String(data?.rejected_requests)}
            icon={<MdInventory size={25} color="white" />}
          />
          <Card
            name="total requests"
            count={String(data?.total_requests)}
            icon={<MdInventory size={25} color="white" />}
          />
        </>
      ) : null}
    </div>
  )
}

export default RequisitionCards
