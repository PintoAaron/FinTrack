'use client'
import { InventoriesTypes } from '@/@types/inventory.types'
import Link from 'next/link'
import React from 'react'
import { Edit } from 'react-feather'

interface EditProps {
  rowData: InventoriesTypes
}

const EditInventory: React.FC<EditProps> = ({ rowData }: EditProps) => {
  return (
    <Link
      href={{
        pathname: `/inventory/${rowData.id}/update`,
        query: {
          data: JSON.stringify(rowData),
        },
      }}
    >
      <Edit height="15px" width="15px" color="#002161" />
    </Link>
  )
}

export default EditInventory
