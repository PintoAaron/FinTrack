import { auth } from '@/auth'
import ClientPage from '@/components/containers/client/client-page-composition'

const page = async () => {
  const session = await auth()
  const permissions = session?.permissions ?? []

  return <ClientPage permissions={permissions} />
}

export default page
