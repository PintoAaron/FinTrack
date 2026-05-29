'use client'
import React from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { roleSchema, type settingsSchema } from '@/validation/role.schema'
import type { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { PermissionOut, IRoleType } from '@/@types/general.types'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRoleManager } from '@/hooks/useRoleManager'

const permissionModules = [
  'asset',
  'inventory',
  'supplier',
  'purchasing',
  'requisition',
  'invoicing',
]

const settingsFields = [
  'system_settings',
  'global_settings',
  'manage_accounts',
  'backup_information',
  'approvals',
  'release',
] as const

type SettingsField = keyof z.infer<typeof settingsSchema>

export function RoleForm({
  formType = 'Add',
  formData,
}: {
  formType?: 'Edit' | 'Add'
  formData?: IRoleType
}) {
  const router = useRouter()
  const { mutateRole, roleData, isLoading } = useRoleManager(formData?.id)

  const { register, handleSubmit, watch, setValue, reset } = useForm<
    z.infer<typeof roleSchema>
  >({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      role_name: '',
      system_settings: true,
      global_settings: false,
      manage_accounts: false,
      backup_information: false,
      approvals: false,
      release: false,
      role_permissions: permissionModules.map((module) => ({
        field: module,
        read: false,
        write: false,
        update: false,
        delete: false,
      })),
    },
  })

  React.useEffect(() => {
    if (roleData) {
      reset({
        role_name: roleData.role_name,
        system_settings: roleData.system_settings,
        global_settings: roleData.global_settings,
        manage_accounts: roleData.manage_accounts,
        backup_information: roleData.backup_information,
        approvals: roleData.approvals,
        release: roleData.release,
        role_permissions: roleData.role_permissions,
      })
    }
  }, [roleData, reset])

  const handleCheckboxChange = (index: number, action: keyof PermissionOut) => {
    const permissions = watch('role_permissions') || []
    const updatedPermissions = {
      ...permissions[index],
      [action]: !permissions[index][action],
    }

    if (action !== 'read') {
      if (updatedPermissions[action]) {
        updatedPermissions.write = true
        updatedPermissions.update = true
        updatedPermissions.delete = true
        updatedPermissions.read = true
      } else {
        updatedPermissions.write = false
        updatedPermissions.update = false
        updatedPermissions.delete = false
        updatedPermissions.read = false
      }
    }
    setValue(`role_permissions.${index}`, updatedPermissions)
  }

  const onSubmit: SubmitHandler<z.infer<typeof roleSchema>> = async (data) => {
    mutateRole.mutate(
      {
        data,
        type: formType,
        roleId: formData?.id,
      },
      {
        onSuccess: () => {
          router.push('/settings/manage-accounts')
        },
      }
    )
  }

  const watchedValue = (setting: SettingsField): boolean => {
    const value = watch(setting)
    return typeof value === 'boolean' ? value : false
  }

  const getPermissionValue = (
    permission: any,
    action: keyof PermissionOut
  ): boolean => {
    return typeof permission[action] === 'boolean' ? permission[action] : false
  }

  if (formType === 'Edit' && isLoading) {
    return <div>Loading...</div>
  }

  return (
    <div className="p-4">
      <form onSubmit={handleSubmit(onSubmit)}>
        <h1 className="font-bold text-2xl my-2">
          {formType === 'Edit' ? 'Edit Role' : 'New Role'}
        </h1>

        <div className="text-textc py-2">
          <h2 className="text-xl">BASIC DETAILS</h2>
          <Separator />
        </div>
        <div className="flex flex-col w-full md:w-1/2 lg:w-2/5 my-4">
          <label htmlFor="role_name" className="py-2">
            Role Name
          </label>
          <Input
            type="text"
            placeholder="Enter role name"
            id="role_name"
            required
            {...register('role_name')}
            className="w-full p-2 border border-gray-300 text-base"
          />
        </div>

        <div className="text-textc py-2 mb-1">
          <h2 className="text-xl">SETTINGS</h2>
          <Separator />
        </div>
        {settingsFields.map((setting) => (
          <div key={setting}>
            <div className="flex items-center my-2 justify-between">
              <label htmlFor={setting} className="py-2 capitalize">
                {setting.replace('_', ' ')}
              </label>
              <Switch
                id={setting}
                checked={watchedValue(setting as SettingsField)}
                onCheckedChange={(checked) =>
                  setValue(setting as SettingsField, checked)
                }
              />
            </div>
            <Separator />
          </div>
        ))}

        <div className="text-textc py-2 my-4">
          <h2 className="text-xl">PERMISSIONS</h2>
          <Separator />
        </div>

        <div className="flex justify-between text-textc">
          <h6>Module</h6>
          <div className="flex space-x-20">
            <h6>Create</h6>
            <h6>Read</h6>
            <h6>Update</h6>
            <h6>Delete</h6>
          </div>
        </div>

        {(watch('role_permissions') || []).map((permission, index) => (
          <div key={permission.field} className="flex justify-between my-6">
            <label htmlFor={permission.field} className="capitalize">
              {permission.field.charAt(0).toUpperCase() +
                permission.field.slice(1)}
            </label>
            <div className="flex space-x-28">
              {['write', 'read', 'update', 'delete'].map((action) => (
                <Checkbox
                  key={action}
                  id={`${permission.field}-${action}`}
                  checked={getPermissionValue(
                    permission,
                    action as keyof PermissionOut
                  )}
                  onCheckedChange={() =>
                    handleCheckboxChange(index, action as keyof PermissionOut)
                  }
                />
              ))}
            </div>
          </div>
        ))}

        <div className="flex flex-col md:flex-row gap-4 mt-6">
          <Link href="/settings/manage-accounts">
            <Button
              disabled={mutateRole.isPending}
              className="text-black bg-secondary shadow-custom"
            >
              Back
            </Button>
          </Link>
          <Button type="submit" disabled={mutateRole.isPending}>
            {mutateRole.isPending ? 'Submitting...' : 'Save Role'}
          </Button>
        </div>
      </form>
    </div>
  )
}
