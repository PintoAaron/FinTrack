import Modal from '@/components/shared/Modal'
import React from 'react'
import ConsumptionItemCard from './consumption-item-card'
import { ConsumptionGroup } from '@/@types/requisition.types'

const ConsumptionAnalysisModal = ({
  consumptions,
  requestId,
}: {
  consumptions: ConsumptionGroup[]
  requestId: number
}) => {
  return (
    <div className="w-full border-2 flex items-center justify-between bg-white rounded-lg p-4">
      <div className="flex flex-col items-start">
        <p>Consumption sheet</p>
        {/*TODO: Change time to time consumption was created or last edited */}
        <p className="text-xs opacity-45">Time</p>
      </div>
      <Modal
        trigger={
          <div className=" text-primary border-active w-full  flex items-center justify-between ">
            <div>
              <p className="text-primary underline font-bold">Edit</p>
            </div>
          </div>
        }
        title={'Consumption Sheet'}
        className="max-w-3xl"
      >
        <ConsumptionItemCard
          requestId={requestId}
          consumptions={consumptions}
        />
      </Modal>
    </div>
  )
}

export default ConsumptionAnalysisModal
