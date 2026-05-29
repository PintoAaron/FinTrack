'use client'
import RequisitionCards from '@/components/containers/requisition/requisition-cards'
import RequisitionTable from '@/components/containers/requisition/requisitionTable'
import GenerateReport from '@/components/GenerateReport'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import React from 'react'
import useRequistion from '@/hooks/useRequistion'

const RequisitionPage = ({ permissions }: { permissions: boolean }) => {
  const router = useRouter()
  const { data } = useRequistion()
  const isSuperior = permissions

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
        ]}
        buttons={
          <>
            <GenerateReport data={data || []} modelName="Requisition" />
            {isSuperior ? (
              <Button
                onClick={() =>
                  router.push(
                    'requisition/purchase-request/new-purchase-request'
                  )
                }
              >
                Create Purchase Request
              </Button>
            ) : (
              <Button onClick={() => router.push('requisition/new-request')}>
                Create New Request
              </Button>
            )}
          </>
        }
      />
      <div className=" py-6 flex flex-col gap-4">
        <RequisitionCards permissions={isSuperior} />
      </div>
      <div>
        <RequisitionTable />
      </div>
    </div>
  )
}

export default RequisitionPage
