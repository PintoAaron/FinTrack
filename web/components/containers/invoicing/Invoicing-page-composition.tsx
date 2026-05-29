import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'

const InvoicingPageComposition = ({ userRole }: { userRole: string }) => {
  return (
    <div className=" flex gap-4 flex-col">
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/invoicing',
            label: 'Invoicing',
          },
        ]}
        buttons={
          <>
            {userRole === 'admin' || userRole === 'Supervisor' ? (
              <div className="flex">
                <Link href="#">
                  <Button>Add New Invoice</Button>
                </Link>
              </div>
            ) : null}
          </>
        }
      />
    </div>
  )
}

export default InvoicingPageComposition
