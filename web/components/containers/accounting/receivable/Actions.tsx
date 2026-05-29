import TooltipTemplate from '@/components/shared/TooltipTemplate'
import { EyeIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React from 'react'
import DeleteReceivable from './DeleteReceivable'

const Actions = ({ id }: { id: string }) => {
  const router = useRouter()
  return (
    <div className="flex items-center  gap-3">
      <TooltipTemplate
        trigger={
          <EyeIcon
            className="w-4 h-4 cursor-pointer"
            onClick={() => router.push(`/accounting/receivable/view/${id}`)}
          />
        }
        message="View Request"
      />
      <TooltipTemplate
        trigger={<DeleteReceivable id={Number(id)} />}
        message="Delete Request"
      />
    </div>
  )
}

export default Actions
