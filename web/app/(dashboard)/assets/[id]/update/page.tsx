import AddAsset from '@/components/containers/assets/AddAsset'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'

const page = ({
  searchParams,
}: {
  params: { id: string }
  searchParams: { data: string }
}) => {
  const data = JSON.parse(searchParams.data)
  return (
    <div>
      <div>
        <DashboardHeaderComponent
          links={[
            {
              href: '',
              label: 'Dashboard',
            },
            {
              href: '/assets',
              label: 'Assets',
            },
            {
              href: '/assets/new',
              label: 'Update asset',
            },
            {
              href: '#',
              label: `${data.displayname}`,
            },
          ]}
        />
      </div>

      <AddAsset formType="Edit" formData={data} />
    </div>
  )
}

export default page
