import { IPurchaseOrder } from '@/@types/purchase.types'
import { fetchApi } from '@/actions/api'
import CreateNewOrder from '@/components/containers/quotation/purchase-order/create-new-purchase-order'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

const Page = async ({ params }: { params: { id: number } }) => {
  const data = await fetchApi<IPurchaseOrder>({
    url: `quotations/${params.id}`,
    method: 'GET',
  })
  return (
    <div className=" flex gap-4 flex-col">
      <DashboardHeaderComponent
        links={[
          {
            href: '/',
            label: 'Dashboard',
          },
          {
            href: '/purchasing',
            label: `Purchasing`,
          },
          {
            href: '/purchasing/quotation',
            label: `Quotation Requests`,
          },
          {
            href: '#',
            label: `${data.displayname}`,
          },
        ]}
      />
      <h1 className="text-2xl my-4 font-bold">
        <CreateNewOrder id={params.id} existingQuotation={data} />
      </h1>
    </div>
  )
}

export default Page
