import React from 'react'
import { REQUEST_STATUS } from '@/@types/general.types'
import { ViewPurchaseRequestData } from '@/@types/table.types'
import { fetchApi } from '@/utils/lib/fetch-client'
import { ViewPurchaseRequestColumns } from '@/components/containers/purschasing/new-request/columns'
import ButtonLink from '@/components/shared/button-link'
import CardTemplate from '@/components/shared/CardTemplate'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import QuotationReqButton from '@/components/QuotationReqButton'
import { DataTable } from '@/components/ui/data-table'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/utils/util'
import { Dot } from 'lucide-react'
import { ViewPurchaseType } from '@/@types/purchase.types'

const Page = async ({ params }: { params: { id: string } }) => {
  const purchasing: ViewPurchaseType = await fetchApi({
    url: `purchase/${params.id}`,
    method: 'GET',
  })

  const tableData: ViewPurchaseRequestData[] = purchasing.items.map((data) => {
    return {
      inventory_id: data.inventory.id,
      inventory_name:
        data.inventory.inventory_name || data.inventory.part_number,
      part_number: data.inventory.part_number,
      asset_id: data.asset.id,
      quantity: data.quantity,
      asset_name: data.asset.asset_name,
      technical_specification: data.technical_specification,
      activity: data.activity,
    }
  })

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
              href: '/purchasing',
              label: `Purchasing`,
            },
            {
              href: `/purchasing/view/${params.id}`,
              label: `View`,
            },
          ]}
        />
        <div>
          {purchasing.status === REQUEST_STATUS.RELEASED && (
            <ButtonLink href="#">Complete work</ButtonLink>
          )}
        </div>
      </div>
      <div className="mt-5 flex items-start">
        <h2 className="font-bold text-5xl">Request #{params?.id}</h2>
        <div className="flex items-center gap-2">
          <Dot
            className={cn(
              'w-12 h-12',
              colorBasedonRequestStatus(purchasing.status)
            )}
          />
          <span className="text-gray-500">{purchasing?.status}</span>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-[70%]">
          <div>
            <h2 className="uppercase text-xl opacity-20 mt-5">Basic details</h2>
            <Separator className="my-2" />
          </div>
          <div className="grid grid-cols-5 gap-5">
            <div>Request Description</div>
            <div className="col-span-4">{purchasing?.description}</div>
          </div>
          <div className="flex justify-end">
            <QuotationReqButton
              status={purchasing.status}
              purchaseId={purchasing.id}
            />
          </div>
          <div className="mt-5">
            <h2 className="uppercase text-xl opacity-20 mt-5">
              Purchasing Items
            </h2>
            <Separator className="my-2" />
          </div>
          <DataTable
            includePagination={false}
            columns={ViewPurchaseRequestColumns}
            data={tableData ?? []}
            enableRowSelection
            emptyDataMessage="No item has been added yet."
          />
        </div>
        <div className="w-[30%] h-full mt-10">
          <CardTemplate
            className="bg-info/10 max-w-full"
            title={'Request Activity'}
            description={'No activity on this request'}
          />
        </div>
      </div>
    </div>
  )
}

export default Page
