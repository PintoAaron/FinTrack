import { ACCOUNT_STATUS, PayableType } from '@/@types/general.types'
import { PayableViewData } from '@/@types/table.types'
import { fetchApi } from '@/actions/api'
import { auth } from '@/auth'
import ViewPayableRequest from '@/components/containers/accounting/payable/view/view-payable-request'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { cn } from '@/utils/util'
import { Dot } from 'lucide-react'

const Page = async ({ params }: { params: { id: string } }) => {
  const user = await auth()
  const isAuthorised = user?.user.role_play.release

  const payable: PayableType = await fetchApi({
    url: `account-payables/${params.id}`,
    method: 'GET',
  })

  const tableData: PayableViewData[] = payable.purchase_order.items.map(
    (item) => ({
      item_name: item.inventory.inventory_name,
      part_number: item.inventory.part_number,
      quantity: item.quantity,
      unit_price: item.rate,
      total_amount: item.amount,
    })
  )

  function colorBasedonPaymentStatus(status: string): string {
    switch (status) {
      case ACCOUNT_STATUS.NOT_PAID:
        return 'text-red-500'
      case ACCOUNT_STATUS.PARTIAL:
        return 'text-yellow-500'
      case ACCOUNT_STATUS.PAID:
        return 'text-green-500'
      default:
        return 'text-gray-500'
    }
  }

  // Calculate payment status
  const getPaymentStatus = () => {
    const amountPaid = payable.amount_paid || 0
    if (amountPaid === 0) return ACCOUNT_STATUS.NOT_PAID
    if (amountPaid === payable.total_amount) return ACCOUNT_STATUS.PAID
    return ACCOUNT_STATUS.PARTIAL
  }

  const currentStatus = getPaymentStatus()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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
              href: '/accounting/payable',
              label: 'Payable',
            },
            {
              href: `/accounting/payable/view/${params.id}`,
              label: 'View',
            },
          ]}
        />
      </div>

      <div className="flex items-center gap-4">
        <h2 className="text-2xl font-bold">APInvoice #{params.id}</h2>
        <div className="flex items-center gap-2">
          <Dot
            className={cn('h-6 w-6', colorBasedonPaymentStatus(currentStatus))}
          />
          <span className="text-sm font-medium text-muted-foreground">
            {currentStatus}
          </span>
        </div>
      </div>

      <ViewPayableRequest
        tableData={tableData}
        request={payable}
        isAuthorised={isAuthorised ?? false}
      />
    </div>
  )
}

export default Page
