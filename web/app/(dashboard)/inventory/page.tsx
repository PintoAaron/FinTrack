import { auth } from '@/auth'
import InventoryPageComposition from '@/components/containers/Inventory/inventory-page-composition'
import React from 'react'
import { returnPermissionObj } from '@/utils/util'

const inventory = async () => {
  const session = await auth()
  const userRole = session?.permissions ?? []

  const iPermission = returnPermissionObj(userRole, 'inventory')

  return <InventoryPageComposition userPermission={iPermission} />
}

export default inventory
