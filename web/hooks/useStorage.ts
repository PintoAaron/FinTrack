import { StorageType } from '@/@types/general.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'

const useStorage = () => {
  const getLocations = useQuery({
    queryKey: ['allStorages'],
    queryFn: async () => {
      const response = await fetchApi<StorageType[]>({
        url: 'storages',
        method: 'GET',
      })
      return response
    },
  })

  return { getLocations }
}

export default useStorage
