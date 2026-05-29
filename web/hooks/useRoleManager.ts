'use client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchApi } from '@/utils/lib/fetch-client'
import { toast } from 'sonner'
import type {
  AddNewRoleType,
  IRoleType,
  PermissionOut,
} from '@/@types/general.types'

interface MutateRoleParams {
  data: AddNewRoleType
  type: 'Add' | 'Edit'
  roleId?: number
}

interface MutationContext {
  previousRoles: IRoleType[] | undefined
}

export function useRoleManager(roleId?: string | number) {
  const queryClient = useQueryClient()

  const getAllRoles = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const response = await fetchApi<IRoleType[]>({
        url: 'roles',
        method: 'GET',
      })
      return response
    },
  })

  const roleQuery = useQuery({
    queryKey: ['role', roleId],
    queryFn: async () => {
      if (!roleId) return null

      const [roleData, permissionsData] = await Promise.all([
        fetchApi<IRoleType>({
          url: `roles/${roleId}`,
          method: 'GET',
        }),
        fetchApi<PermissionOut[]>({
          url: `roles/${roleId}/permissions`,
          method: 'GET',
        }),
      ])

      return {
        ...roleData,
        role_permissions: permissionsData,
      }
    },
    enabled: !!roleId,
  })

  const mutateRole = useMutation<
    IRoleType,
    Error,
    MutateRoleParams,
    MutationContext
  >({
    mutationFn: async ({ data, type, roleId }) => {
      const isEdit = type === 'Edit'
      const endpoint = isEdit ? `roles/${roleId}` : 'roles'
      const method = isEdit ? 'PUT' : 'POST'

      try {
        const promiseFunc = fetchApi<IRoleType>({
          url: endpoint,
          method,
          body: JSON.stringify(data),
        })

        toast.promise(promiseFunc, {
          loading: `${isEdit ? 'Updating' : 'Creating'} role...`,
          success: `Role ${isEdit ? 'updated' : 'created'} successfully`,
          error: (err: Error) =>
            err.message || `Failed to ${isEdit ? 'update' : 'create'} role`,
        })

        const response = await promiseFunc
        return response
      } catch (error: any) {
        toast.error(
          error.message || `Failed to ${isEdit ? 'update' : 'create'} role`
        )
        throw error
      }
    },
    onMutate: async ({ data, type, roleId }) => {
      await queryClient.cancelQueries({ queryKey: ['roles'] })
      if (roleId) {
        await queryClient.cancelQueries({ queryKey: ['role', roleId] })
      }

      const previousRoles = queryClient.getQueryData<IRoleType[]>(['roles'])

      if (previousRoles) {
        if (type === 'Add') {
          queryClient.setQueryData<IRoleType[]>(['roles'], (old) => {
            if (!old)
              return [
                {
                  ...data,
                  id: Date.now(),
                  user_count: 0,
                  created_at: new Date().toISOString(),
                },
              ]
            return [
              ...old,
              {
                ...data,
                id: Date.now(),
                user_count: 0,
                created_at: new Date().toISOString(),
              },
            ]
          })
        } else if (roleId) {
          queryClient.setQueryData<IRoleType[]>(['roles'], (old) => {
            if (!old) return previousRoles
            return old.map((role) =>
              role.id === roleId ? { ...role, ...data } : role
            )
          })

          queryClient.setQueryData(['role', roleId], (old: any) => ({
            ...(old || {}),
            ...data,
            id: roleId,
          }))
        }
      }

      return { previousRoles }
    },
    onError: (
      err: Error,
      variables: MutateRoleParams,
      context: MutationContext | undefined
    ) => {
      if (context?.previousRoles) {
        queryClient.setQueryData(['roles'], context.previousRoles)
        if (variables.roleId) {
          queryClient.setQueryData(['role', variables.roleId], null)
        }
      }
    },
    onSuccess: (data, { type, roleId }) => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      if (roleId) {
        queryClient.invalidateQueries({ queryKey: ['role', roleId] })
      }
    },
  })

  const deleteRole = useMutation<IRoleType, Error, number, MutationContext>({
    mutationFn: async (roleId: number) => {
      try {
        const promiseFunc = fetchApi<IRoleType>({
          url: `roles/${roleId}`,
          method: 'DELETE',
        })

        toast.promise(promiseFunc, {
          loading: 'Deleting role...',
          success: 'Role deleted successfully',
          error: (err: Error) => err.message || 'Failed to delete role',
        })

        const response = await promiseFunc
        return response
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete role')
        throw error
      }
    },
    onMutate: async (roleId) => {
      await queryClient.cancelQueries({ queryKey: ['roles'] })
      const previousRoles = queryClient.getQueryData<IRoleType[]>(['roles'])

      queryClient.setQueryData<IRoleType[]>(['roles'], (old) => {
        if (!old) return []
        return old.filter((role) => role.id !== roleId)
      })

      return { previousRoles }
    },
    onError: (
      err: Error,
      roleId: number,
      context: MutationContext | undefined
    ) => {
      if (context?.previousRoles) {
        queryClient.setQueryData(['roles'], context.previousRoles)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
    },
  })

  return {
    getAllRoles,
    roleData: roleQuery.data,
    isLoading: roleQuery.isLoading,
    mutateRole,
    deleteRole,
  }
}
