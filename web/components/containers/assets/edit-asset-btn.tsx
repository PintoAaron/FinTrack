import { AssetData } from '@/@types/asset.types'
import Link from 'next/link'
import React from 'react'
import { Edit } from 'react-feather'

interface EditProps {
  rowData: AssetData
}

const EditAsset: React.FC<EditProps> = ({ rowData }) => {
  return (
    <Link
      href={{
        pathname: `/assets/${rowData.id}/update`,
        query: { data: JSON.stringify(rowData) },
      }}
    >
      <Edit height="15px" width="15px" color="#002161" />
    </Link>
  )
}

export default EditAsset
