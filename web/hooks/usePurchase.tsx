'use client'
import { PurchaseData, PurchaseNewRequestData } from '@/@types/table.types'
import { fetchApi } from '@/actions/api'
import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { ApiError } from '@/@types/general.types'
import { useState } from 'react'
import { useSelection } from '@/utils/contexts/selection-context'
import { QuotationPdf } from '@/components/containers/quotation/PdfGenerator'
import { pdf } from '@react-pdf/renderer'

interface IPurchase {
  id: number
  displayname: string
  quantity: number
  status: string
  description: string
  user: {
    id: number
    user_name: string
    email: string
  }
  created_at: string
}
const queryClient = getQueryClient()

const usePurchase = ({ purchasing_id }: { purchasing_id?: number }) => {
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false)
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const { selectedRows, hasSelectedRows } =
    useSelection<PurchaseNewRequestData>()

  const { data, isLoading } = useQuery({
    queryKey: ['purchase'],
    queryFn: async () => {
      const response = await fetchApi<IPurchase[]>({
        url: 'purchase',
        method: 'GET',
      })
      return response
    },
    select(data) {
      const res: PurchaseData[] = data.map(
        ({ id, quantity, status, created_at, description, displayname }) => ({
          id,
          quantity,
          displayname,
          status,
          created_at,
          description,
        })
      )
      return res
    },
  })

  const reqQuotation = useMutation({
    mutationKey: ['creating-new-quotation-request'],
    mutationFn: async (data: {
      purchase_request_id: number
      items: {
        inventory_id: number
        quantity: number
      }[]
    }) => {
      try {
        const promiseFunc = fetchApi({
          url: 'quotations',
          method: 'POST',
          body: JSON.stringify(data),
        })
        const quotationResponse = await promiseFunc

        toast.promise(promiseFunc, {
          success: 'Quotation request created successfully',
          loading: 'Generating pdf',
        })
        return quotationResponse
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to create quotation request')
        throw error
      }
    },
    onSuccess: async () => {
      const quotationData = {
        id: purchasing_id?.toString() ?? '',
        date: new Date().toLocaleDateString(),
        items: selectedRows.map((item) => ({
          name: item.inventory_name || item.part_number,
          quantity: item.quantity,
        })),
      }
      const pdfDoc = <QuotationPdf {...quotationData} />
      const blob = await pdf(pdfDoc).toBlob()
      const url = URL.createObjectURL(blob)

      setPdfUrl(url)
      setIsPdfModalOpen(true)
      setIsConfirmModalOpen(false)
      queryClient.invalidateQueries({ queryKey: ['quotation-requests'] })
    },
  })
  return {
    data,
    isLoading,
    reqQuotation,
    isPdfModalOpen,
    setIsPdfModalOpen,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    pdfUrl,
    setPdfUrl,
    selectedRows,
    hasSelectedRows,
  }
}

export default usePurchase
