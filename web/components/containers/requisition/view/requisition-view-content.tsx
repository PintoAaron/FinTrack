import CardTemplate from '@/components/shared/CardTemplate'
import { DataTable } from '@/components/ui/data-table'
import { Separator } from '@/components/ui/separator'
import React, { useEffect, useState } from 'react'
import { REQUEST_STATUS } from '@/@types/general.types'
import { format } from 'date-fns'
import { Textarea } from '@/components/ui/textarea'
import { ViewRequestColumns } from '../new-request/columns'
import { RequisitionNewRequestData } from '@/@types/table.types'
import { useDebounceValue } from 'usehooks-ts'
import qs from 'query-string'
import { useRouter } from 'next/navigation'
import ConsumptionAnalysisModal from '../consumption-analysis/consumption-analysis-modal'
import { ViewRequisitionType } from '@/@types/requisition.types'
import CreateConsumptionAnalysisModal from '../consumption-analysis/create-consumption-analysis-modal'

const RequisitionViewContent = ({
  requisition,
  tableData,
}: {
  requisition: ViewRequisitionType | undefined
  tableData: RequisitionNewRequestData[]
}) => {
  const router = useRouter()
  const [addComment, setAddComment] = useState(false)

  const consumptionSheetExist = Boolean(requisition?.consumption_sheet.length)

  const [comment, setComment] = useState<string | null>(null)
  const debouncedValue = useDebounceValue(comment, 200)

  useEffect(() => {
    const query = {
      comment: debouncedValue[0],
    }

    const url = qs.stringifyUrl(
      {
        url: window.location.href,
        query,
      },
      {
        skipEmptyString: true,
        skipNull: true,
      }
    )
    router.push(url)
  }, [debouncedValue, router])

  return (
    <div className="flex items-start gap-4">
      <div className="w-[70%]">
        <div>
          <h2 className="uppercase text-xl opacity-20 mt-5">Basic details</h2>
          <Separator className="my-2" />
        </div>
        <div className="grid grid-cols-5 gap-5">
          <div>Requestor</div>
          <div className="col-span-4 capitalize">
            {requisition?.user.user_name}
          </div>

          <div>Request Destination</div>
          <div className="col-span-4">{requisition?.destination?.location}</div>

          <div>Date Submitted</div>
          <div className="col-span-4">
            {format(new Date(requisition?.created_at ?? ''), 'dd/MM/yyyy')}
          </div>

          <div>Request Description</div>
          <div className="col-span-4">{requisition?.description}</div>

          <div>Comment</div>
          <div className="col-span-4">
            {requisition?.status === REQUEST_STATUS.NEW && !addComment ? (
              <p
                onClick={() => setAddComment(true)}
                className="text-primary underline font-bold cursor-pointer"
              >
                Add comment
              </p>
            ) : (
              requisition?.comment
            )}
            {addComment && (
              <Textarea
                placeholder="Add comment here"
                onChange={(e) => setComment(e.target.value)}
              />
            )}
          </div>
        </div>

        <div className="mt-5">
          <h2 className="uppercase text-xl opacity-20 mt-5">Request Items</h2>
          <Separator className="my-2" />
        </div>
        <DataTable
          includePagination={false}
          columns={ViewRequestColumns}
          data={tableData ?? []}
          emptyDataMessage="No item has been added yet."
        />
      </div>
      <div className="w-[30%] h-full mt-10 flex flex-col gap-10">
        <CardTemplate
          className="bg-info/10 max-w-full"
          title={'Request Activity'}
          description={'No activity on this request'}
        />
        {requisition?.status === REQUEST_STATUS.RELEASED && (
          <CardTemplate
            className="bg-info/10 max-w-full"
            title={'Consumption analysis'}
            description={''}
            content={
              <div className="flex w-full">
                {consumptionSheetExist ? (
                  <ConsumptionAnalysisModal
                    requestId={requisition.id}
                    consumptions={requisition.consumption_sheet}
                  />
                ) : (
                  <CreateConsumptionAnalysisModal
                    requestId={requisition.id}
                    items={requisition.items}
                  />
                )}
              </div>
            }
          />
        )}
        {requisition?.status === REQUEST_STATUS.COMPLETED && (
          <CardTemplate
            className="bg-info/10 max-w-full"
            title={'Consumption analysis'}
            description={''}
            content={
              <div className="flex w-full">
                {/* <ConsumptionAnalysisModal /> */}
                {/* TODO: Work on this */}
                {/* {requisition.consumption_analysis} */}
              </div>
            }
          />
        )}
      </div>
    </div>
  )
}

export default RequisitionViewContent
