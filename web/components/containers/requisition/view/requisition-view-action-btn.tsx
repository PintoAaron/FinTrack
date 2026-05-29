'use client'
import { REQUEST_STATUS } from '@/@types/general.types'
import {
  IUpdateRequisition,
  ViewRequisitionType,
} from '@/@types/requisition.types'
import { Button } from '@/components/ui/button'
import { useSearchParams } from 'next/navigation'
import React from 'react'
import CompleteWorkModal from './complete-work-modal'
import { useCurrentUser } from '@/hooks/use-current-user'
import useRequistion from '@/hooks/useRequistion'
import SimplifiedAlertModal from '@/components/shared/simplified-alert-modal'

const RequistionViewBtn = ({
  requisition,
  isAuthorised,
}: {
  requisition: ViewRequisitionType
  isAuthorised: boolean
}) => {
  const user = useCurrentUser()
  const { approveRejectRequest } = useRequistion()
  const searchParams = useSearchParams()
  const comment = searchParams.get('comment')

  const filledConsumptionSheet =
    requisition?.consumption_sheet?.length > 0 ? true : false

  const updateItems = requisition.items.map((items) => {
    return {
      inventory_id: items.inventory.id,
      quantity: items.quantity,
      asset_id: items.asset.id,
      technical_specification: items.technical_specification,
    }
  })

  function handleRequest({ status }: { status: REQUEST_STATUS }) {
    const data: IUpdateRequisition = {
      items: updateItems,
      destination_id: requisition.destination.id,
      description: requisition.description,
      comment: comment ?? '',
      status,
    }
    approveRejectRequest.mutateAsync({
      status,
      data,
      requistionId: requisition.id,
    })
  }

  return (
    <div>
      {requisition.status === REQUEST_STATUS.RELEASED &&
        user?.id === requisition.user.id && (
          <CompleteWorkModal
            mutationFn={handleRequest}
            hasReturns={requisition.has_returns}
            isFilled={filledConsumptionSheet}
          />
        )}
      {requisition.status === REQUEST_STATUS.REJECTED && isAuthorised && (
        <SimplifiedAlertModal
          trigger={'Close Request'}
          title={'Are you sure you want to close this Request'}
          description={'This action cannot be undone'}
          action={() => {
            handleRequest({ status: REQUEST_STATUS.CLOSED })
          }}
        />
      )}
      {requisition.status === REQUEST_STATUS.CLOSED && (
        <Button variant={'outline'} disabled>
          Work Completed
        </Button>
      )}
      {requisition.status === REQUEST_STATUS.APPROVED && isAuthorised && (
        <SimplifiedAlertModal
          trigger={'Release'}
          title={'Are you sure you want to Release this Request'}
          description={'This action cannot be undone'}
          action={() => {
            handleRequest({ status: REQUEST_STATUS.RELEASED })
          }}
        />
      )}
      {requisition.status === REQUEST_STATUS.NEW && isAuthorised && (
        <div className="flex gap-x-3">
          <SimplifiedAlertModal
            trigger={'Cancel Request'}
            title={'Are you sure you want to Cancel this Request'}
            description={'This action cannot be undone'}
            variant={'secondary'}
            action={() => {
              handleRequest({ status: REQUEST_STATUS.REJECTED })
            }}
          />
          <SimplifiedAlertModal
            trigger={' Approve Request'}
            title={'Are you sure you want to Approve this Request'}
            description={'This action cannot be undone'}
            action={() => {
              handleRequest({ status: REQUEST_STATUS.APPROVED })
            }}
          />
        </div>
      )}
    </div>
  )
}

export default RequistionViewBtn
