import TooltipTemplate from '@/components/shared/TooltipTemplate'
import { EyeIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React from 'react'
import DeletePayable from './DeletePayable'

const Actions = ({ id }: { id: string }) => {
  const router = useRouter()
  return (
    <div className="flex items-center  gap-3">
      <TooltipTemplate
        trigger={
          <EyeIcon
            className="w-4 h-4 cursor-pointer"
            onClick={() => router.push(`/accounting/payable/view/${id}`)}
          />
        }
        message="View Request"
      />
      <TooltipTemplate
        trigger={<DeletePayable id={Number(id)} />}
        message="Delete Request"
      />
    </div>
  )
}

export default Actions
