import { IUser } from '@/@types/auth.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'

const useUser = () => {
  const getUsers = useQuery({
    queryKey: ['user-accounts'],
    queryFn: async () => {
      const response = await fetchApi<IUser[]>({
        url: 'users',
        method: 'GET',
      })
      return response
    },
  })

  return { getUsers }
}

export default useUser
