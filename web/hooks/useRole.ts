import { IRoleType } from '@/@types/general.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'

const useRole = () => {
  const getAllRoles = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const response = await fetchApi<IRoleType[]>({
        url: 'roles',
        method: 'GET',
      })
      return response
    },
    select(data) {
      return data.map((item) => ({
        ...item,
      }))
    },
  })

  return { getAllRoles }
}

export default useRole
