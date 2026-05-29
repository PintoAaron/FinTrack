'use client'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'
import SupplierTable from './SupplierTable'
import useSupplier from '@/hooks/useSupplier'
import { IPermissions } from '@/@types/auth.types'
import { checkPermission } from '@/utils/util'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import GenerateReport from '@/components/GenerateReport'

const SupplierPage = ({ permissions }: { permissions: IPermissions[] }) => {
  const isAllowed = checkPermission(permissions, 'supplier', 'write')
  const { getAllSuppliers } = useSupplier()
  return (
    <div className="flex flex-col gap-4 align-center">
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/supplier',
            label: 'Supplier',
          },
        ]}
        buttons={
          <>
            {isAllowed ? (
              <div className="flex gap-4">
                <GenerateReport
                  data={getAllSuppliers.data || []}
                  modelName="Supplier"
                />
                <Link href="/supplier/new">
                  <Button>Add New Supplier</Button>
                </Link>
              </div>
            ) : null}
          </>
        }
      />

      <div>
        <SupplierTable
          isLoading={getAllSuppliers.isLoading}
          data={getAllSuppliers.data}
        />
      </div>
    </div>
  )
}

export default SupplierPage
