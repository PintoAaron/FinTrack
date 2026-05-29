'use client'
import QuotationTable from '@/components/containers/quotation/quotationTable'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import React from 'react'

const page = () => {
  return (
    <div className=" flex gap-4 flex-col">
      <div className=" flex gap-4 flex-col">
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
              href: '/purchasing/quotation',
              label: `Quotation Requests`,
            },
          ]}
        />
      </div>
      <h1 className="text-2xl my-2 font-bold">Quotation Requests</h1>
      <QuotationTable />
    </div>
  )
}

export default page
