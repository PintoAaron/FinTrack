import { IReturns } from '@/@types/requisition.types'
import TooltipTemplate from '@/components/shared/TooltipTemplate'
import { EyeIcon, Trash2 } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

const ReturnsActions = ({ rowData }: { rowData: IReturns }) => {
  return (
    <div className="flex items-center  gap-3">
      <TooltipTemplate
        trigger={
          <Link
            href={{
              pathname: `/requisition/returns/${rowData.displayname}/view/`,
              query: { data: JSON.stringify(rowData) },
            }}
          >
            <EyeIcon className="w-4 h-4 cursor-pointer" />
          </Link>
        }
        message="View Request"
      />
      <TooltipTemplate
        trigger={<Trash2 className="w-4 h-4 cursor-pointer" />}
        message="Delete Request"
      />
    </div>
  )
}

export default ReturnsActions
