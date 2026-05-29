import { IClientType } from '@/@types/general.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'
import { formatDate } from 'date-fns'

const useClient = () => {
  const getAllClients = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const response = await fetchApi<IClientType[]>({
        url: 'clients',
        method: 'GET',
      })
      return response
    },
    select(data) {
      return data?.map((supply) => ({
        ...supply,
        createdDate: formatDate(supply.created_at, 'yyyy-MM-dd'),
      }))
    },
  })

  return { getAllClients }
}

export default useClient
