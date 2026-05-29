import Modal from '@/components/shared/Modal'
import { Button } from '@/components/ui/button'
import React from 'react'
import ConsumptionAnalysisNotFilled from '../consumption-analysis/consumption-analysis-not-filled'
import ConsumptionAnalysisFilled from '../consumption-analysis/consumption-analysis-filled'
import { DialogClose } from '@/components/ui/dialog'
import ConsumptionAnalysisNoReturns from '../consumption-analysis/consumption-analysis-no-returns'
import { REQUEST_STATUS } from '@/@types/general.types'

const CompleteWorkModal = ({
  isFilled,
  hasReturns,
  mutationFn,
}: {
  isFilled: boolean
  hasReturns: boolean
  mutationFn: ({ status }: { status: REQUEST_STATUS }) => void
}) => {
  function completeRequest() {
    mutationFn({ status: REQUEST_STATUS.COMPLETED })
  }
  return (
    <Modal
      trigger={<Button>Complete work</Button>}
      dialogFooter={
        isFilled && hasReturns ? (
          <div className="flex w-full space-x-1">
            <Button
              className="w-1/2 capitalize"
              variant={'outline'}
              type="submit"
            >
              Edit consumption Sheet
            </Button>
            <Button className="w-1/2" type="submit">
              Confirm
            </Button>
          </div>
        ) : isFilled && !hasReturns ? (
          <div className="flex w-full space-x-1">
            <Button
              onClick={() => completeRequest()}
              className="w-1/2 hover:bg-red-800"
              type="submit"
            >
              Yes
            </Button>
            <DialogClose asChild>
              <div className=" w-1/2 text-black border border-primary bg-secondary hover:bg-primary/90 px-3 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
                No
              </div>
            </DialogClose>
          </div>
        ) : null
      }
    >
      {!isFilled && <ConsumptionAnalysisNotFilled />}
      {isFilled && hasReturns ? (
        <ConsumptionAnalysisFilled />
      ) : isFilled && !hasReturns ? (
        <ConsumptionAnalysisNoReturns />
      ) : null}
    </Modal>
  )
}

export default CompleteWorkModal
