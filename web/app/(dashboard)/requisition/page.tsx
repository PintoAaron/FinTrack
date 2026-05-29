import RequisitionPage from '@/components/containers/requisition/requisition-page-composition'
import { auth } from '@/auth'

export default async function Requisition() {
  const session = await auth()
  const permissions = session?.user?.role_play?.release ?? false

  return <RequisitionPage permissions={permissions} />
}
