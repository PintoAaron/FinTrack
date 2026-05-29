'use client'
import React from 'react'
import { Button } from '@/components/ui/button'
import Modal from '@/components/shared/Modal'
import usePurchase from '@/hooks/usePurchase'
import { ApiError } from 'next/dist/server/api-utils'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function QuotationReqButton({
  purchaseId,
  status,
}: {
  purchaseId: number
  status: string
}) {
  const router = useRouter()
  const {
    reqQuotation,
    hasSelectedRows,
    isPdfModalOpen,
    pdfUrl,
    selectedRows,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    setIsPdfModalOpen,
  } = usePurchase({ purchasing_id: purchaseId })

  const handleGenerateQuotationRequest = async () => {
    try {
      const quotationRequestData = {
        purchase_request_id: purchaseId,
        items: selectedRows.map((item) => ({
          inventory_id: item.inventory_id,
          quantity: item.quantity,
        })),
      }
      await reqQuotation.mutateAsync(quotationRequestData)
      router.refresh()
    } catch (error) {
      const apiError = error as ApiError
      toast.error(apiError.message || 'Quotation request failed')
      setIsConfirmModalOpen(false)
      throw error
    }
  }

  const handleDownloadPdf = () => {
    if (pdfUrl) {
      const link = document.createElement('a')
      link.href = pdfUrl
      link.download = `Quotation_Request_${purchaseId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      setIsPdfModalOpen(false)
      URL.revokeObjectURL(pdfUrl)
      router.push('/purchasing')
    }
  }

  return (
    <div className="flex justify-end">
      {hasSelectedRows && (
        <Button
          onClick={() => setIsConfirmModalOpen(true)}
          disabled={reqQuotation.isPending || status !== 'New'}
        >
          {reqQuotation.isPending
            ? 'Generating Quotation...'
            : 'Generate Quotation Request'}
        </Button>
      )}

      <Modal
        open={isConfirmModalOpen}
        onOpenChange={() => setIsConfirmModalOpen(false)}
        title="Confirm Quotation Request"
        description={`Are you sure you want to create quotation request for Request #${purchaseId}?`}
      >
        <div className="mt-4 flex justify-end space-x-2">
          <Button
            variant="destructive"
            onClick={() => setIsConfirmModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGenerateQuotationRequest}
            disabled={reqQuotation.isPending}
          >
            {reqQuotation.isPending ? 'Generating...' : 'Confirm'}
          </Button>
        </div>
      </Modal>

      {isPdfModalOpen && pdfUrl && (
        <Modal
          open={isPdfModalOpen}
          onOpenChange={() => setIsPdfModalOpen(false)}
          title="Quotation PDF Preview"
          description="Preview of your generated quotation request."
        >
          <iframe
            src={`${pdfUrl}#toolbar=0`}
            className="w-full flex justify-center h-[600px] border"
            title="PDF Preview"
          />
          <div className="mt-4 flex justify-end space-x-2">
            <Button
              variant="destructive"
              onClick={() => setIsPdfModalOpen(false)}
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
