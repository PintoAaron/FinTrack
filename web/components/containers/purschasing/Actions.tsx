import TooltipTemplate from '@/components/shared/TooltipTemplate'
import { EyeIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React from 'react'
import DeletePurchase from './DeletePurchaseRequest'

const Actions = ({ id }: { id: string }) => {
  const router = useRouter()
  return (
    <div className="flex items-center  gap-3">
      <TooltipTemplate
        trigger={
          <EyeIcon
            className="w-4 h-4 cursor-pointer"
            onClick={() => router.push(`/purchasing/view/${id}`)}
          />
        }
        message="View Purchase Request"
      />
      <TooltipTemplate
        trigger={<DeletePurchase id={Number(id)} />}
        message="Delete Purchase Request"
      />
    </div>
  )
}

export default Actions
