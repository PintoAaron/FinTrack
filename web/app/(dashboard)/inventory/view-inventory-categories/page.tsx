import { auth } from '@/auth'
import AddNewCategory from '@/components/containers/Inventory/add-new-inventory-category'
import ViewTable from '@/components/containers/Inventory/view-all-inventory-category-table'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'

const page = async () => {
  const session = await auth()
  const userRole = session?.user?.role_play.role_name
  return (
    <div className="flex flex-col gap-8">
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/inventory',
            label: 'Inventory',
          },
          {
            href: '/view-inventory-categories',
            label: 'View Inventory Categories',
          },
        ]}
        buttons={
          <>
            {userRole === 'admin' || userRole === 'Supervisor' ? (
              <div className="flex mb-5">
                <AddNewCategory />
              </div>
            ) : null}
          </>
        }
      />

      <div>
        <ViewTable />
      </div>
    </div>
  )
}

export default page
