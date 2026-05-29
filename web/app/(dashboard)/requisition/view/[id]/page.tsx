import { auth } from '@/auth'
import RequisitionViewComposition from '@/components/containers/requisition/view/requisition-view-composition'

const Page = async ({ params }: { params: { id: string } }) => {
  const user = await auth()
  const isAuthorised = user?.user.role_play.approvals

  return (
    // TODO: Change status of the approval when action is applied instead of routing the user to the the requisition page.
    <RequisitionViewComposition
      isAuthorised={isAuthorised}
      requisitionId={params.id}
    />
  )
}

export default Page
