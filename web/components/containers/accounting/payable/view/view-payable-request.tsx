'use client'
import { ACCOUNT_STATUS, PayableType } from '@/@types/general.types'
import { PayableViewData } from '@/@types/table.types'
import Modal from '@/components/shared/Modal'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { fetchApi } from '@/utils/lib/fetch-client'
import { useMutation } from '@tanstack/react-query'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { toast } from 'sonner'
import React from 'react'
import { payableViewTableColumns } from './columns'
import { format, addMonths } from 'date-fns'
import { useRouter } from 'next/navigation'

const ViewPayableRequest = ({
  request,
  isAuthorised,
  tableData,
}: {
  request: PayableType
  isAuthorised: boolean
  tableData: PayableViewData[]
}) => {
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [amount, setAmount] = React.useState('')
  const queryClient = getQueryClient()
  const router = useRouter()

  const subTotal = tableData.reduce((sum, item) => sum + item.total_amount, 0)
  const nhil = subTotal * 0.025 // 2.5%
  const getFund = subTotal * 0.025 // 2.5%
  const covidLevy = subTotal * 0.01 // 1%
  const vat = subTotal * 0.15 // 15%
  const formattedDueDate = format(
    addMonths(new Date(request.created_at), 3),
    'dd/MM/yy'
  )

  const mutation = useMutation({
    mutationFn: async (data: { amount_paid: number }) => {
      try {
        const promiseFunc = fetchApi({
          url: `account-payables/${request.id}`,
          method: 'PUT',
          body: JSON.stringify(data),
        })
        toast.promise(promiseFunc, {
          loading: 'Processing payment...',
          success: 'Payment processed successfully',
          error: 'Failed to process payment',
        })
        router.refresh()
        return await promiseFunc
      } catch (error: any) {
        toast.error(error.message || 'Failed to process payment')
        throw error
      }
    },
    onSettled: () => {
      setIsModalOpen(false)
      queryClient.invalidateQueries({ queryKey: ['payable'] })
      setAmount('')
    },
  })

  const handleSubmit = () => {
    const paymentAmount = parseFloat(amount)
    if (isNaN(paymentAmount)) {
      toast.error('Please enter a valid amount')
      return
    }

    const previousAmountPaid = request.amount_paid || 0
    const remainingAmount = request.total_amount - previousAmountPaid
    const newTotalAmountPaid = previousAmountPaid + paymentAmount

    if (newTotalAmountPaid > request.total_amount) {
      toast.error(`Payment amount cannot exceed ${remainingAmount}`)
      return
    }

    mutation.mutate({ amount_paid: newTotalAmountPaid })
    router.refresh()
  }

  const getPaymentStatus = () => {
    const amountPaid = request.amount_paid || 0
    if (amountPaid === 0) return ACCOUNT_STATUS.NOT_PAID
    if (amountPaid === request.total_amount) return ACCOUNT_STATUS.PAID
    return ACCOUNT_STATUS.PARTIAL
  }

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <div>
      <div className="justify-between flex items-center">
        <span></span>
        {isAuthorised && (
          <Button
            disabled={getPaymentStatus() === ACCOUNT_STATUS.PAID}
            onClick={() => setIsModalOpen(true)}
          >
            Change Status
          </Button>
        )}
      </div>

      <Modal
        open={isModalOpen}
        onOpenChange={() => {
          setIsModalOpen
        }}
        title="Process Payment"
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-2">
              Remaining Amount:{' '}
              {formatAmount(request.total_amount - (request.amount_paid || 0))}
            </p>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter payment amount"
              className="w-full"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={mutation.isPending}>
              {mutation.isPending ? 'Processing...' : 'Submit Payment'}
            </Button>
          </div>
        </div>
      </Modal>

      <div className="flex flex-wrap gap-5 my-5">
        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Supplier Name: </div>
            <div className="capitalize">{request?.supplier.company_name}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Account Name:</div>
            <div>{request?.supplier.bank_account_name}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Due Date: </div>
            <div>{formattedDueDate}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Bank Name </div>
            <div>{request?.supplier.bank_name}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Account Number: </div>
            <div>{request?.supplier.bank_account_number}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Amount Paid: </div>
            <div>
              {formatAmount(request?.amount_paid || 0)} /{' '}
              {formatAmount(request?.total_amount)}
            </div>
          </div>
        </div>
      </div>

      <DataTable
        includePagination={false}
        enableSearch={false}
        columns={payableViewTableColumns}
        data={tableData ?? []}
        emptyDataMessage="No item has been added yet."
      />

      <div className="mt-6 space-y-4 bg-[#F6F9FC] p-4 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">Subtotal:</span>
          <span className="font-medium">{formatAmount(subTotal)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">NHIL (2.5%):</span>
          <span className="font-medium">{formatAmount(nhil)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">GETFund Levy (2.5%):</span>
          <span className="font-medium">{formatAmount(getFund)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">Covid-19 Levy (1%):</span>
          <span className="font-medium">{formatAmount(covidLevy)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">VAT (15%):</span>
          <span className="font-medium">{formatAmount(vat)}</span>
        </div>
        <Separator />
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold">Total Amount:</span>
          <span className="text-lg font-bold">
            {formatAmount(request?.total_amount)}
          </span>
        </div>
      </div>
    </div>
  )
}

export default ViewPayableRequest
