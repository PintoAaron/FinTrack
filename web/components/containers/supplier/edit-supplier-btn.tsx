import { SupplierData } from '@/@types/table.types'
import Link from 'next/link'
import React from 'react'
import { Edit } from 'react-feather'

interface EditProps {
  rowData: SupplierData
}

const EditSupplier: React.FC<EditProps> = ({ rowData }) => {
  return (
    <Link
      href={{
        pathname: '/supplier/update',
        query: { data: JSON.stringify(rowData) },
      }}
    >
      <Edit height="15px" width="15px" color="#002161" />
    </Link>
  )
}

export default EditSupplier
