import { auth } from '@/auth'
import InvoicingPageComposition from '@/components/containers/invoicing/Invoicing-page-composition'

const page = async () => {
  const session = await auth()
  const userRole = session?.user?.role_play.role_name
  return <InvoicingPageComposition userRole={userRole ?? ''} />
}

export default page
