import { useQuery } from '@tanstack/react-query'
import { fetchApi } from '@/actions/api'
import { AccountSettingsType } from '@/@types/general.types'

export function useAccountSettings() {
  const { data: settings, isLoading } = useQuery({
    queryKey: ['account-settings'],
    queryFn: async () => {
      const response = await fetchApi<AccountSettingsType>({
        url: 'account-settings',
        method: 'GET',
      })
      return response
    },
  })

  return {
    settings,
    isLoading,
  }
}
