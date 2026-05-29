'use client'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import React from 'react'
import { receivableInvoiceColumns } from './columns'
import { ReceivableInvoiceData } from '@/@types/table.types'
import {
  inoviceItemSchema,
  newInvoiceSchema,
} from '@/validation/receivable.schema'
import { ICreateReceivable, ACCOUNT_STATUS } from '@/@types/general.types'
import { FormFieldTemplate } from '@/components/shared/FormTemplate'
import { receivableNewInvoiceFormFields } from '@/utils/constants/@receivable.data'
import { Check, Trash2 } from 'lucide-react'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import useClient from '@/hooks/useClient'

const CreateNewInvoice = () => {
  const router = useRouter()
  const queryClient = getQueryClient()
  const [tableData, setTableData] = React.useState<ReceivableInvoiceData[]>([])
  const [calculations, setCalculations] = React.useState({
    subTotal: 0,
    nhil: 0,
    getFund: 0,
    covidLevy: 0,
    vat: 0,
    totalAmount: 0,
  })

  const { getAllClients } = useClient()
  const formFields = receivableNewInvoiceFormFields()

  React.useEffect(() => {
    const subTotal = tableData.reduce((sum, item) => sum + item.amount, 0)

    const fetchTaxCalculations = async () => {
      try {
        const apiResponse = await fetch('/api/tax-calculator', {
          body: JSON.stringify({ amount: subTotal }),
          method: 'POST',
        }).then((res) => res.json())

        const vat = Number(apiResponse.data.VATPayable)
        const totalAmount = Number(apiResponse.data.totalTaxInclusiveValue)

        const nhil = subTotal * 0.025
        const getFund = subTotal * 0.025
        const covidLevy = subTotal * 0.01

        setCalculations({
          subTotal,
          nhil,
          getFund,
          covidLevy,
          vat,
          totalAmount,
        })
      } catch (error) {
        console.error('Error fetching tax calculations:', error)
        toast.error('Failed to calculate taxes')
        setCalculations({
          subTotal,
          nhil: 0,
          getFund: 0,
          covidLevy: 0,
          vat: 0,
          totalAmount: subTotal,
        })
      }
    }

    fetchTaxCalculations()
  }, [tableData])

  const onNewItemSubmit = (
    data: Omit<ReceivableInvoiceData, 'amount'> & {
      unit_price: number
      quantity: number
    }
  ) => {
    try {
      const quantity = Number(data.quantity)
      const unitPrice = Number(data.unit_price)

      if (isNaN(quantity) || isNaN(unitPrice)) {
        throw new Error('Invalid quantity or unit price')
      }

      const amount = quantity * unitPrice
      const newItem = {
        name: data.name,
        quantity,
        unit_price: unitPrice,
        amount,
      }

      setTableData((prev) => [...prev, newItem])
    } catch (error) {
      toast.error('Please enter valid numbers for quantity and unit price')
    }
  }

  const handleClearAll = () => {
    setTableData([])
    reset({
      client_id: '',
      summary: '',
    })
  }

  const { handleSubmit, control, reset } = useForm({
    resolver: zodResolver(newInvoiceSchema),
    defaultValues: {
      client_id: '',
      summary: '',
    },
  })

  const mutation = useMutation({
    mutationKey: ['creating-new-invoice'],
    mutationFn: async (data: ICreateReceivable) => {
      try {
        const promiseFunc = fetchApi({
          url: 'account-receivables',
          method: 'POST',
          body: JSON.stringify(data),
        })

        toast.promise(promiseFunc, {
          loading: 'Creating invoice...',
          success: 'Invoice Created successfully',
          error: 'Failed to Create Invoice',
        })

        return await promiseFunc
      } catch (error: any) {
        toast.error(error.message || 'Failed to create invoice')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['receivables'] })
    },
    onSuccess: () => {
      router.refresh()
      router.push('/accounting/receivable')
    },
  })

  const onSubmit: SubmitHandler<{ client_id: string; summary: string }> = (
    data
  ) => {
    if (tableData.length === 0) {
      toast.error('Please add at least one invoice item')
      return
    }

    mutation.mutateAsync({
      client_id: Number(data.client_id),
      summary: data.summary,
      items: tableData,
      status: ACCOUNT_STATUS.NOT_PAID,
      tax:
        calculations.nhil +
        calculations.getFund +
        calculations.covidLevy +
        calculations.vat,
      total_amount: calculations.totalAmount,
    })
  }

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      <form id="add-receivable-invoice" onSubmit={handleSubmit(onSubmit)}>
        <h2 className="text-xl font-semibold text-muted-foreground uppercase">
          Basic details
        </h2>
        <Separator className="my-4" />
        <div className="space-y-6">
          <div className="lg:w-1/2">
            <Label
              className="font-medium text-muted-foreground"
              htmlFor="client_id"
            >
              Client
            </Label>
            <Controller
              control={control}
              name="client_id"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  name={field.name}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select Client" />
                  </SelectTrigger>
                  <SelectContent>
                    {getAllClients.data?.map((value) => (
                      <SelectItem key={value.id} value={String(value.id)}>
                        {value.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div>
            <Label
              className="font-medium text-muted-foreground"
              htmlFor="summary"
            >
              Summary
            </Label>
            <Controller
              control={control}
              name="summary"
              render={({ field }) => (
                <Textarea
                  {...field}
                  className="mt-2"
                  placeholder="Max. 250 characters"
                />
              )}
            />
          </div>
        </div>
      </form>

      <div>
        <h2 className="text-xl font-semibold text-muted-foreground uppercase">
          Invoice Items
        </h2>
        <Separator className="my-4" />
        <DataTable
          enableSearch={false}
          includePagination={false}
          columns={receivableInvoiceColumns}
          data={tableData}
          emptyDataMessage="No item has been added yet."
        />
      </div>

      <FormFieldTemplate<typeof inoviceItemSchema>
        title=""
        defaultValues={{
          name: '',
          quantity: 1,
          unit_price: 0,
          amount: 0,
        }}
        fields={formFields}
        name="add-new-invoice-item"
        className="flex mt-5"
        fieldClassName="grid grid-cols-4 gap-4 flex-grow"
        schema={inoviceItemSchema}
        onSubmit={onNewItemSubmit}
        resetFormAfterSubmit={true}
        customBtn={
          <div className="flex items-center gap-2 w-[10%] justify-center">
            <button
              type="submit"
              className="hover:text-primary transition-colors"
            >
              <Check className="h-5 w-5" />
            </button>
            <button
              type="reset"
              className="hover:text-destructive transition-colors"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        }
      />

      <div className="mt-6 space-y-4 bg-[#F6F9FC] p-4 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">Subtotal:</span>
          <span className="font-medium">
            GHS {formatAmount(calculations.subTotal)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">NHIL (2.5%):</span>
          <span className="font-medium">
            GHS {formatAmount(calculations.nhil)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">GETFund Levy (2.5%):</span>
          <span className="font-medium">
            GHS {formatAmount(calculations.getFund)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">Covid-19 Levy (1%):</span>
          <span className="font-medium">
            GHS {formatAmount(calculations.covidLevy)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">VAT (15%):</span>
          <span className="font-medium">
            GHS {formatAmount(calculations.vat)}
          </span>
        </div>
        <Separator />
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold">Total Amount:</span>
          <span className="text-lg font-bold">
            GHS {formatAmount(calculations.totalAmount)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleClearAll} variant="outline" type="button">
          Clear
        </Button>
        <Button
          type="submit"
          form="add-receivable-invoice"
          disabled={tableData.length === 0}
        >
          Submit
        </Button>
      </div>
    </div>
  )
}

export default CreateNewInvoice
