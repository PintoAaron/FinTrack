import { IPurchaseOrder } from '@/@types/purchase.types'
import PoViewContent from '@/components/containers/purschasing/purchasing-orders/view/po-view-content'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'

const Page = async ({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: {
    data: string
  }
}) => {
  const decodedData: IPurchaseOrder = JSON.parse(searchParams.data)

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
              href: '/purchasing',
              label: `Purchasing`,
            },
            {
              href: '/purchasing/purchase-orders',
              label: `Purchase Orders`,
            },
            {
              href: `/purchasing/purchasing-orders/${params.id}`,
              label: `#${params.id}`,
            },
          ]}
        />
      </div>
      <div className="mt-5 flex items-start">
        <h2 className="font-bold text-5xl">Purchase Order #{params?.id}</h2>
      </div>
      <PoViewContent tableData={decodedData} />
    </div>
  )
}

export default Page
