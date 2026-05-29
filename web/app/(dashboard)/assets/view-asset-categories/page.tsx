import { auth } from '@/auth'
import AddNewCategory from '@/components/containers/assets/add-new-asset-category'
import ViewAssetCategories from '@/components/containers/assets/view-all-asset-category-table'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'

const page = async () => {
  const session = await auth()
  const isAuthorised = session?.user.role_play.global_settings
  return (
    <div className="flex flex-col gap-8">
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/assets',
            label: 'Assets',
          },
          {
            href: '/view-asset-categories',
            label: 'View Asset Categories',
          },
        ]}
        buttons={
          <>
            {isAuthorised && (
              <div className="flex mb-5">
                <AddNewCategory />
              </div>
            )}
          </>
        }
      />

      <div>
        <ViewAssetCategories />
      </div>
    </div>
  )
}

export default page
