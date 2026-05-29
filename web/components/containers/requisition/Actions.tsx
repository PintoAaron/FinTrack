import TooltipTemplate from '@/components/shared/TooltipTemplate'
import { EyeIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React from 'react'
import DeleteRequisition from './DeleteRequest'

const Actions = ({ id }: { id: string }) => {
  const router = useRouter()
  return (
    <div className="flex items-center  gap-3">
      <TooltipTemplate
        trigger={
          <EyeIcon
            className="w-4 h-4 cursor-pointer"
            onClick={() => router.push(`/requisition/view/${id}`)}
          />
        }
        message="View Request"
      />
      <TooltipTemplate
        trigger={<DeleteRequisition id={Number(id)} />}
        message="Delete Request"
      />
    </div>
  )
}

export default Actions
