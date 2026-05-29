import { ClientData } from '@/@types/table.types'
import Link from 'next/link'
import React from 'react'
import { Edit } from 'react-feather'

interface EditProps {
  rowData: ClientData
}

const EditClient: React.FC<EditProps> = ({ rowData }) => {
  return (
    <Link
      href={{
        pathname: '/client/update',
        query: { data: JSON.stringify(rowData) },
      }}
    >
      <Edit height="15px" width="15px" color="#002161" />
    </Link>
  )
}

export default EditClient
