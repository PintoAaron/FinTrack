import { IReturns } from '@/@types/requisition.types'
import { returnViewColumns } from '@/components/containers/requisition/returns/returns-columns'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { DataTable } from '@/components/ui/data-table'
import { format } from 'date-fns'
import React from 'react'

const page = ({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { data: string }
}) => {
  const decodedData = JSON.parse(searchParams.data) as IReturns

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
              href: '/returns',
              label: `Returns`,
            },
            {
              href: `/requisition/returns/${params.id}/view`,
              label: `View`,
            },
          ]}
        />
      </div>
      <div className="mt-7">
        <h2 className="font-bold text-4xl"> Return #{params.id}</h2>
        <div className="text-[#8898AA] py-2 mb-6 mt-4">
          <h1 className="text-xl uppercase">BASIC DETAILS</h1>
          <hr />
        </div>
        <div className="flex flex-col w-[40%] gap-y-5">
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Return Source</p>
            <p className="font-semibold">{decodedData.source.name}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Return Destination</p>
            <p className="font-semibold">{decodedData.destination.name}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Date Create</p>
            <p className="font-semibold">
              {format(new Date(decodedData.created_at), 'dd/MM/yyyy')}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Return Description</p>
            <p className="font-semibold">{decodedData.description}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Comment</p>
            <p className="font-semibold">{decodedData.comment}</p>
          </div>
        </div>

        <div className="text-[#8898AA] py-2 mb-6 mt-4">
          <h1 className="text-xl uppercase">RETURN ITEMS</h1>
          <hr />
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <DataTable
            columns={returnViewColumns}
            data={decodedData.items ?? []}
            emptyDataMessage="No data available"
          />
        </div>
      </div>
    </div>
  )
}

export default page
