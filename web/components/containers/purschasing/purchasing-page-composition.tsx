import BreadcrumbTemplate from '@/components/shared/BreadcrumbTemplate'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'

const PurchasingPageComposition = ({ userRole }: { userRole: string }) => {
  return (
    <div className=" flex gap-4 flex-col">
      <div className="bg-white flex items-center justify-between p-2 gap-2">
        <div className="flex items-start text-primary">
          <BreadcrumbTemplate
            links={[
              {
                href: '/dashboard',
                label: 'Dashboard',
              },
              {
                href: '/purchasing',
                label: 'Purchase Orders',
              },
            ]}
          />
        </div>
        {userRole === 'admin' || userRole === 'Supervisor' ? (
          <div className="flex">
            <Link href="#">
              <Button>Add New Purchase</Button>
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default PurchasingPageComposition
