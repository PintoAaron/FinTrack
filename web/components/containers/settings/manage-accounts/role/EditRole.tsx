import React from 'react'
import Link from 'next/link'
import { Edit } from 'lucide-react'
import { RData } from '@/@types/table.types'

const EditRole = ({ rowData }: { rowData: RData }) => {
  return (
    <Link
      href={{
        pathname: '/settings/manage-accounts/update-role',
        query: { data: JSON.stringify(rowData) },
      }}
    >
      <Edit height="15px" width="15px" color="#002161" />
    </Link>
  )
}

export default EditRole
