import SupplierPage from '@/components/containers/supplier/supplier-page-composition'
import { auth } from '@/auth'

const page = async () => {
  const session = await auth()
  const permissions = session?.permissions ?? []

  return <SupplierPage permissions={permissions} />
}

export default page
