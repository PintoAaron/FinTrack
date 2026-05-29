import Modal from '@/components/shared/Modal'
import React from 'react'

const ConsumptionAnalysisModal = () => {
  return (
    <div className="w-full border-2 bg-white rounded-lg">
      <Modal
        trigger={
          <div className=" text-primary border-active p-4 w-full">
            Add Consumption sheet
          </div>
        }
      ></Modal>
    </div>
  )
}

export default ConsumptionAnalysisModal
