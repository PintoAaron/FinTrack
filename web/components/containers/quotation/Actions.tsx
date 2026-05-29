import TooltipTemplate from '@/components/shared/TooltipTemplate'
import { EyeIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React from 'react'
import DeleteQuotation from './DeleteQuotation'

const Actions = ({ id, isClosed }: { id: string; isClosed: boolean }) => {
  const router = useRouter()
  return (
    <div className="flex items-center  gap-3">
      <TooltipTemplate
        trigger={
          <EyeIcon
            className={`w-4 h-4 ${isClosed ? 'opacity-20 cursor-not-allowed' : 'cursor-pointer'}`}
            onClick={() =>
              !isClosed && router.push(`/purchasing/quotation/view/${id}`)
            }
          />
        }
        message="View Quotation Request"
      />
      <TooltipTemplate
        trigger={<DeleteQuotation id={Number(id)} />}
        message="Delete Quoation Request"
      />
    </div>
  )
}

export default Actions
