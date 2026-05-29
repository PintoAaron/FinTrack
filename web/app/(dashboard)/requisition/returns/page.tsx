import { IReturns } from '@/@types/requisition.types'
import { fetchApi } from '@/actions/api'
import RequisitionReturnsTable from '@/components/containers/requisition/returns/requisition-returns-table'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

const page = async () => {
  const returns: IReturns[] = await fetchApi({
    url: `returns`,
    method: 'GET',
  })
  return (
    <div className=" flex gap-4 flex-col">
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
            href: '/requisition/returns',
            label: `Returns`,
          },
        ]}
      />
      <div>
        <RequisitionReturnsTable data={returns} />
      </div>
    </div>
  )
}

export default page
