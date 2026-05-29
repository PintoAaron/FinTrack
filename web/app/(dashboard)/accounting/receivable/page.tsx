'use client'
import React from 'react'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import Receivable from '@/components/containers/accounting/receivable/receivable'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

const ReceivablePage = () => {
  const router = useRouter()
  return (
    <div className=" flex gap-4 flex-col">
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/accounting',
            label: 'Accounting',
          },
          {
            href: '/receivable',
            label: 'Receivable',
          },
        ]}
        buttons={
          <>
            <Button
              onClick={() => router.push('/accounting/receivable/new-invoice')}
            >
              Create New Invoice
            </Button>
          </>
        }
      />

      <Receivable />
    </div>
  )
}

export default ReceivablePage
