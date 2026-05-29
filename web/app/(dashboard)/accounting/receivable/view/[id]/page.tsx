import { ACCOUNT_STATUS, ReceivableType } from '@/@types/general.types'
import { ReceivableInvoiceData } from '@/@types/table.types'
import { fetchApi } from '@/actions/api'
import { auth } from '@/auth'
import ViewReceivableInvoice from '@/components/containers/accounting/receivable/view/view-receivable-invoice'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { cn } from '@/utils/util'
import { Dot } from 'lucide-react'

const Page = async ({ params }: { params: { id: string } }) => {
  const user = await auth()
  const isAuthorised = user?.user.role_play.release

  const invoice: ReceivableType = await fetchApi({
    url: `account-receivables/${params.id}`,
    method: 'GET',
  })

  const tableData: ReceivableInvoiceData[] = invoice.items.map((item) => ({
    name: item.name,
    quantity: item.quantity,
    unit_price: item.unit_price,
    amount: item.amount,
  }))

  function colorBasedonRequestStatus(status: string): string {
    switch (status) {
      case ACCOUNT_STATUS.NOT_PAID:
        return 'text-yellow-600'
      case ACCOUNT_STATUS.PARTIAL:
        return 'text-cyan-600'
      case ACCOUNT_STATUS.PAID:
        return 'text-green-600'
      default:
        return 'text-gray-600'
    }
  }

  const getPaymentStatus = () => {
    const amountPaid = invoice.amount_paid || 0
    if (amountPaid === 0) return ACCOUNT_STATUS.NOT_PAID
    if (amountPaid === invoice.total_amount) return ACCOUNT_STATUS.PAID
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
              href: '/accounting/receivable',
              label: 'Receivable',
            },
            {
              href: `/accounting/receivable/view/${params.id}`,
              label: `View ARInvoice #${params.id}`,
            },
          ]}
        />
      </div>

      <div className="flex items-center gap-4">
        <h2 className="text-2xl font-bold">ARInvoice #{params.id}</h2>
        <div className="flex items-center gap-2">
          <Dot
            className={cn('h-6 w-6', colorBasedonRequestStatus(currentStatus))}
          />
          <span className="text-sm font-medium text-muted-foreground">
            {currentStatus}
          </span>
        </div>
      </div>

      <ViewReceivableInvoice
        tableData={tableData}
        inovice={invoice}
        isAuthorised={isAuthorised ?? false}
      />
    </div>
  )
}

export default Page
