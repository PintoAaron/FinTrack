'use client'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'
import ClientTable from './ClientTable'
import { IPermissions } from '@/@types/auth.types'
import { checkPermission } from '@/utils/util'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import GenerateReport from '@/components/GenerateReport'
import useClient from '@/hooks/useClient'

const ClientPage = ({ permissions }: { permissions: IPermissions[] }) => {
  const isAllowed = checkPermission(permissions, 'supplier', 'write')
  const { getAllClients } = useClient()
  return (
    <div className="flex flex-col gap-4 align-center">
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/client',
            label: 'Client',
          },
        ]}
        buttons={
          <>
            {isAllowed ? (
              <div className="flex gap-4">
                <GenerateReport
                  data={getAllClients.data || []}
                  modelName="Client"
                />
                <Link href="/client/new">
                  <Button>Add New Client</Button>
                </Link>
              </div>
            ) : null}
          </>
        }
      />

      <div>
        <ClientTable
          isLoading={getAllClients.isLoading}
          data={getAllClients.data}
        />
      </div>
    </div>
  )
}

export default ClientPage
