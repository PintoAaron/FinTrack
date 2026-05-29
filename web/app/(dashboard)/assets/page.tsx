import React from 'react'
import { auth } from '@/auth'
import AssetPage from '@/components/containers/assets/asset-page-composition'
import { returnPermissionObj } from '@/utils/util'
import { redirect } from 'next/navigation'

const Page = async () => {
  const session = await auth()
  const user = session?.permissions ?? []
  if (!session?.user.is_verified) {
    console.log('user is not verified')
    redirect('/settings/system-settings')
  }
  const assetPermissions = returnPermissionObj(user, 'asset')

  return <AssetPage userPermissions={assetPermissions} />
}

export default Page
