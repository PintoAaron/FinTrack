'use client'
import RoleTable from './RoleTable'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useRoleManager } from '@/hooks/useRoleManager'

const Roles = () => {
  const router = useRouter()
  const { getAllRoles } = useRoleManager()

  return (
    <div className="bg-white p-1">
      <div className="flex justify-end items-center mb-9">
        <Button
          onClick={() => router.push('/settings/manage-accounts/add-new-role')}
        >
          Add role
        </Button>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <RoleTable isLoading={getAllRoles.isLoading} data={getAllRoles.data} />
      </div>
    </div>
  )
}

export default Roles
