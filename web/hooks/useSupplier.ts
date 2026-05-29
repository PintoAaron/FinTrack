import { ISupplierType } from '@/@types/general.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'
import { formatDate } from 'date-fns'

const useSupplier = () => {
  const getAllSuppliers = useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => {
      const response = await fetchApi<ISupplierType[]>({
        url: 'suppliers',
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

  return { getAllSuppliers }
}

export default useSupplier
