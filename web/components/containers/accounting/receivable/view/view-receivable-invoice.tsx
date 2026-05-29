'use client'
import { ACCOUNT_STATUS, ReceivableType } from '@/@types/general.types'
import { ReceivableInvoiceData } from '@/@types/table.types'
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
import { receivableInvoiceColumns } from '../new-invoice/columns'
import { useRouter } from 'next/navigation'

const ViewReceivableInvoice = ({
  inovice,
  isAuthorised,
  tableData,
}: {
  inovice: ReceivableType
  isAuthorised: boolean
  tableData: ReceivableInvoiceData[]
}) => {
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [amount, setAmount] = React.useState('')
  const queryClient = getQueryClient()
  const router = useRouter()

  const subTotal = tableData.reduce((sum, item) => sum + item.amount, 0)
  const taxRate = ((inovice.tax || 0) / subTotal) * 100

  const mutation = useMutation({
    mutationFn: async (data: { amount_paid: number }) => {
      try {
        const promiseFunc = fetchApi({
          url: `account-receivables/${inovice.id}`,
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
      queryClient.invalidateQueries({ queryKey: ['receivable'] })
    },
  })

  const handleSubmit = () => {
    const paymentAmount = parseFloat(amount)
    if (isNaN(paymentAmount)) {
      toast.error('Please enter a valid amount')
      return
    }

    const previousAmountPaid = inovice.amount_paid || 0
    const remainingAmount = inovice.total_amount - previousAmountPaid
    const newTotalAmountPaid = previousAmountPaid + paymentAmount

    if (newTotalAmountPaid > inovice.total_amount) {
      toast.error(`Payment amount cannot exceed ${remainingAmount}`)
      return
    }

    mutation.mutate({ amount_paid: newTotalAmountPaid })
  }

  const getPaymentStatus = () => {
    const amountPaid = inovice.amount_paid || 0
    if (amountPaid === 0) return ACCOUNT_STATUS.NOT_PAID
    if (amountPaid === inovice.total_amount) return ACCOUNT_STATUS.PAID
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
              {formatAmount(inovice.total_amount - (inovice.amount_paid || 0))}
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
            <div>Client Name: </div>
            <div className="capitalize">{inovice?.client.company_name}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Bank Name:</div>
            <div>{inovice?.client.bank_name}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Account Name: </div>
            <div>{inovice?.client.bank_account_name}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Payment Status: </div>
            <div className="font-semibold">{getPaymentStatus()}</div>
          </div>
        </div>

        <div className="w-full md:w-1/2 lg:w-1/3">
          <div className="flex space-x-5">
            <div>Amount Paid: </div>
            <div>
              {formatAmount(inovice?.amount_paid || 0)} /{' '}
              {formatAmount(inovice?.total_amount)}
            </div>
          </div>
        </div>
      </div>

      <div className="flex space-x-5">
        <div>Summary: </div>
        <div>{inovice?.summary}</div>
      </div>

      <div className="mt-5">
        <h2 className="uppercase text-xl opacity-20 mt-5">Invoice Items</h2>
        <Separator className="my-2" />
      </div>
      <DataTable
        includePagination={false}
        enableSearch={false}
        columns={receivableInvoiceColumns}
        data={tableData ?? []}
        emptyDataMessage="No item has been added yet."
      />

      <div className="mt-6 space-y-4 bg-[#F6F9FC] p-4 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">Subtotal:</span>
          <span className="font-medium">{formatAmount(subTotal)}</span>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">
              Tax Rate ({taxRate.toFixed(2)}%):
            </span>
          </div>
          <span className="font-medium">{formatAmount(inovice?.tax || 0)}</span>
        </div>
        <Separator />
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold">Total Amount:</span>
          <span className="text-lg font-bold">
            {formatAmount(inovice?.total_amount)}
          </span>
        </div>
      </div>
    </div>
  )
}

export default ViewReceivableInvoice
