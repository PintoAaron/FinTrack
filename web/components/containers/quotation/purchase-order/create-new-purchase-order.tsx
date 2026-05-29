'use client'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  IUpdateQuotationData,
  purchaseOrderSchema,
  PurchaseOrderSchema,
} from '@/validation/quotation.schema'
import { fetchApi } from '@/utils/lib/fetch-client'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import useSupplier from '@/hooks/useSupplier'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { IPurchaseOrder } from '@/@types/purchase.types'
import { ApiError } from '@/@types/general.types'
import { SimpleDateField } from '@/components/ui/datefield'
import Modal from '@/components/shared/Modal'
import { PurchaseOrderPDF } from '@/components/containers/quotation/PdfGenerator'
import { pdf, PDFViewer } from '@react-pdf/renderer'
import Link from 'next/link'

const CreateNewPurchaseOrder = ({
  id,
  existingQuotation,
}: {
  id: number
  existingQuotation: IPurchaseOrder
}) => {
  const router = useRouter()
  const queryClient = getQueryClient()
  const { getAllSuppliers } = useSupplier()
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false)
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null)
  const [pdfDoc, setPdfDoc] = useState<React.ReactElement | null>(null)

  const form = useForm<PurchaseOrderSchema>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: {
      supplier_id: existingQuotation.supplier.id.toString() ?? '',
      tax: existingQuotation.tax ?? 0,
      shippingMethod: existingQuotation.shipping_method ?? '',
      shippingTerms: existingQuotation.shipping_terms ?? '',
      requestItems: existingQuotation.items.map((item) => ({
        amount: item.amount,
        itemName: item.inventory.inventory_name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        inventory_id: item.inventory.id,
      })),
    },
  })

  const { fields } = useFieldArray({
    name: 'requestItems',
    control: form.control,
  })

  const [totalsState, setTotalsState] = useState<{
    subtotal: number
    nhil: number
    getFund: number
    covidLevy: number
    vat: number
    total: number
  }>({
    subtotal: 0,
    nhil: 0,
    getFund: 0,
    covidLevy: 0,
    vat: 0,
    total: 0,
  })

  const calculateTotals = async () => {
    const items = form.watch('requestItems')

    const subtotal = items.reduce((sum, item) => {
      const amount = (item.quantity || 0) * (item.unitPrice || 0)
      return sum + amount
    }, 0)

    const apiResponse = await fetch('/api/tax-calculator', {
      body: JSON.stringify({ amount: subtotal }),
      method: 'POST',
    }).then((res) => res.json())

    const nhil = subtotal * 0.025
    const getFund = subtotal * 0.025
    const covidLevy = subtotal * 0.01
    const vat = subtotal * 0.15
    const total = subtotal + nhil + getFund + covidLevy + vat

    setTotalsState({
      subtotal,
      nhil,
      getFund,
      covidLevy,
      vat,
      total,
    })

    console.log('Calculated Totals:', {
      subtotal,
      nhil,
      getFund,
      covidLevy,
      vat,
      total,
      apiResponse,
    })
  }

  const updateAmount = (index: number) => {
    const items = form.watch('requestItems')
    const quantity = items[index]?.quantity || 0
    const unitPrice = items[index]?.unitPrice || 0
    const amount = quantity * unitPrice

    form.setValue(`requestItems.${index}.amount`, amount)
    calculateTotals()
  }

  const mutation = useMutation({
    mutationKey: ['editing-quotation'],
    mutationFn: async (data: IUpdateQuotationData) => {
      try {
        // REVIEW: Update the data of the payload to have the new tax format.
        console.log('Mutation payload:', data)
        const promiseFunc = fetchApi({
          url: `quotations/${id}`,
          method: 'PUT',
          body: JSON.stringify(data),
        })
        toast.promise(promiseFunc, {
          loading: 'Updating quotation...',
          success: 'Purchase Order updated successfully',
        })
        const res = await promiseFunc
        console.log(res, 'Server Response')
        return res
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to update quotation')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['quotation'] })
    },
    onSuccess: () => {},
  })

  const onSubmit = async (data: PurchaseOrderSchema) => {
    try {
      const updatedData: IUpdateQuotationData = {
        delivery_date: data.deliveryDate.toISOString(),
        items: data.requestItems.map((item) => ({
          inventory_id: item.inventory_id,
          amount: item.amount,
          quantity: item.quantity,
          rate: item.unitPrice,
        })),
        purchase_request_id: existingQuotation.purchase_request_id,
        shipping_method: data.shippingMethod,
        shipping_terms: data.shippingTerms,
        status: 'open',
        supplier_id: parseInt(data.supplier_id),
        tax:
          totalsState.nhil +
          totalsState.getFund +
          totalsState.covidLevy +
          totalsState.vat,
        total_amount: totalsState.total,
      }

      await mutation.mutateAsync(updatedData)

      const pdfData = {
        id: id.toString(),
        date: new Date().toLocaleDateString(),
        shipping_method: updatedData.shipping_method,
        shipping_terms: updatedData.shipping_terms,
        delivery_date: new Date(data.deliveryDate).toLocaleDateString(),
        supplier_name:
          getAllSuppliers.data?.find((s) => s.id === updatedData.supplier_id)
            ?.company_name || '',
        supplier_address: existingQuotation.supplier.company_name || '',
        supplier_number: existingQuotation.supplier.company_number || '',
        items: data.requestItems.map((item) => ({
          item_name: item.itemName,
          unit_price: item.unitPrice,
          quantity: item.quantity,
          amount: item.amount,
        })),
        sub_total: totalsState.subtotal,
        nhil: totalsState.nhil,
        getFund: totalsState.getFund,
        covidLevy: totalsState.covidLevy,
        vat: totalsState.vat,
        total_amount: totalsState.total,
      }

      console.log('PDF Data:', pdfData)

      const pdfDocElement = <PurchaseOrderPDF {...pdfData} />
      setPdfDoc(pdfDocElement)

      const blob = await pdf(pdfDocElement).toBlob()
      const url = URL.createObjectURL(blob)
      setPdfBlobUrl(url)

      setIsPdfModalOpen(true)
    } catch (error) {
      console.error('Error submitting purchase order:', error)
      toast.error('Failed to create purchase order')
    }
  }

  const handleDownloadPdf = () => {
    if (pdfBlobUrl) {
      const link = document.createElement('a')
      link.href = pdfBlobUrl
      link.download = `Purchase_Order_${existingQuotation.id}.pdf`
      link.click()
      URL.revokeObjectURL(pdfBlobUrl)
      setIsPdfModalOpen(false)
      router.push('/purchasing/purchase-orders')
    }
  }

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="flex flex-col">
            <h2 className="uppercase text-xl opacity-20">Basic Details</h2>
            <Separator />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="supplier_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Supplier or Vendor</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select supplier" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {getAllSuppliers.data?.map((value) => (
                        <SelectItem key={value.id} value={String(value.id)}>
                          {value.company_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="deliveryDate"
              render={({ field }) => (
                <SimpleDateField
                  showDaysAfterToday
                  label="Delivery Date"
                  field={field}
                />
              )}
            />
            <FormField
              control={form.control}
              name="shippingMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Shipping Method</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="shippingTerms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Shipping Terms</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Max. 250 characters"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div>
            <h2 className="uppercase text-xl opacity-20">Quotation Items</h2>
            <Separator />
          </div>
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-4 gap-4">
                <FormField
                  control={form.control}
                  name={`requestItems.${index}.itemName`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel
                        className={index !== 0 ? 'sr-only' : undefined}
                      >
                        Item Name
                      </FormLabel>
                      <FormControl>
                        <Input disabled {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`requestItems.${index}.quantity`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel
                        className={index !== 0 ? 'sr-only' : undefined}
                      >
                        Quantity
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => {
                            field.onChange(parseFloat(e.target.value) || 0)
                            updateAmount(index)
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`requestItems.${index}.unitPrice`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel
                        className={index !== 0 ? 'sr-only' : undefined}
                      >
                        Unit Price
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => {
                            field.onChange(parseFloat(e.target.value) || 0)
                            updateAmount(index)
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`requestItems.${index}.amount`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel
                        className={index !== 0 ? 'sr-only' : undefined}
                      >
                        Amount
                      </FormLabel>
                      <FormControl>
                        <Input type="number" {...field} disabled />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-2 bg-[#F6F9FC] p-5 rounded-lg">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>GHS {totalsState.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>NHIL (2.5%):</span>
              <span>GHS {totalsState.nhil.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>GETFund Levy (2.5%):</span>
              <span>GHS {totalsState.getFund.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Covid-19 Levy (1%):</span>
              <span>GHS {totalsState.covidLevy.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>VAT (15%):</span>
              <span>GHS {totalsState.vat.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total Amount:</span>
              <span>GHS {totalsState.total.toFixed(2)}</span>
            </div>
          </div>
          <div className="flex space-x-5">
            <Link href="/purchasing/quotation">
              <Button type="button" variant="outline">
                Back
              </Button>
            </Link>
            <Button type="submit">Create Purchase Order</Button>
          </div>
        </form>
      </Form>

      {isPdfModalOpen && pdfDoc && (
        <Modal
          open={isPdfModalOpen}
          onOpenChange={() => setIsPdfModalOpen((prev) => !prev)}
          title="Purchase Order PDF Preview"
          description="Preview of your generated purchase order."
        >
          <PDFViewer width="100%" height="600px">
            {pdfDoc}
          </PDFViewer>
          <div className="mt-4 flex justify-end space-x-2">
            <Button
              variant="destructive"
              onClick={() => {
                setIsPdfModalOpen(false)
                router.push('/purchasing/purchase-orders')
              }}
            >
              Close
            </Button>
            <Button onClick={handleDownloadPdf}>Download PDF</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default CreateNewPurchaseOrder
