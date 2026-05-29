import { RequisitionItems } from '@/@types/requisition.types'
import Modal from '@/components/shared/Modal'
import React from 'react'
import CreateConsumptionItemCard from './create-consumption-item-card '

const CreateConsumptionAnalysisModal = ({
  items,
  requestId,
}: {
  items: RequisitionItems[]
  requestId: number
}) => {
  return (
    <div className="w-full border-2 bg-white rounded-lg">
      <Modal
        trigger={
          <div className=" text-primary border-active p-4 text-start">
            Add Consumption sheet
          </div>
        }
        title={'Consumption Sheet'}
        className="max-w-3xl"
      >
        <CreateConsumptionItemCard requestId={requestId} items={items} />
      </Modal>
    </div>
  )
}

export default CreateConsumptionAnalysisModal
