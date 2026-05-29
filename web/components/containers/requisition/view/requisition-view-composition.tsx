'use client'
import React from 'react'
import RequistionViewBtn from './requisition-view-action-btn'
import { Dot } from 'lucide-react'
import { REQUEST_STATUS } from '@/@types/general.types'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { cn } from '@/utils/util'
import RequisitionViewContent from './requisition-view-content'
import { fetchApi } from '@/utils/lib/fetch-client'
import { useQuery } from '@tanstack/react-query'
import { ViewRequisitionType } from '@/@types/requisition.types'

function colorBasedonRequestStatus(status: string): string {
  if (status === REQUEST_STATUS.APPROVED) {
    return 'text-lime-600'
  }
  if (status === REQUEST_STATUS.CANCELLED) {
    return 'text-red-900'
  }
  if (status === REQUEST_STATUS.CLOSED) {
    return 'text-cyan-600'
  }
  if (status === REQUEST_STATUS.COMPLETED) {
    return 'text-primary'
  }
  if (status === REQUEST_STATUS.NEW) {
    return 'text-blue-600'
  }
  if (status === REQUEST_STATUS.PENDING) {
    return 'text-yellow-600'
  }
  if (status === REQUEST_STATUS.REJECTED) {
    return 'text-red-500'
  }
  if (status === REQUEST_STATUS.RELEASED) {
    return 'text-violet-700'
  }

  return ''
}

const RequisitionViewComposition = ({
  isAuthorised,
  requisitionId,
}: {
  requisitionId: string
  isAuthorised: boolean | undefined
}) => {
  const { data: requisition, isLoading } = useQuery({
    queryKey: ['get-requisition-request'],
    queryFn: async () => {
      const response = await fetchApi<ViewRequisitionType>({
        url: `requisitions/${requisitionId}`,
        method: 'GET',
      })
      return response
    },
  })

  const tableData = requisition?.items.map((data) => {
    return {
      inventory_id: data.inventory.inventory_name || data.inventory.part_number,
      asset_id: data.asset.asset_id,
      quantity: data.quantity,
      technical_specification: data.technical_specification,
      activity: '',
    }
  })

  if (isLoading) return <>loading...</>
  return (
    <div>
      <div className="flex items-center justify-between">
        <DashboardHeaderComponent
          links={[
            {
              href: '/dashboard',
              label: 'Dashboard',
            },
            {
              href: '/requisition',
              label: `Requisition`,
            },
            {
              href: `/requisition/view/${requisitionId}`,
              label: `View`,
            },
          ]}
        />
        <RequistionViewBtn
          isAuthorised={isAuthorised ?? false}
          requisition={requisition!}
        />
      </div>
      <div className="mt-5 flex items-start">
        <h2 className="font-bold text-5xl">
          Request #{requisition?.displayname}
        </h2>
        <div className="flex items-center gap-2">
          <Dot
            className={cn(
              'w-12 h-12',
              colorBasedonRequestStatus(requisition?.status ?? '')
            )}
          />
          <span className="text-gray-500">{requisition?.status}</span>
        </div>
      </div>
      <RequisitionViewContent
        requisition={requisition}
        tableData={tableData ?? []}
      />
    </div>
  )
}

export default RequisitionViewComposition
