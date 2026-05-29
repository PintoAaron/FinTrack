import { QuotationData } from '@/@types/table.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'

const useQuotation = () => {
  const fetchAllQuotations = () => {
    const { data, isLoading } = useQuery({
      queryKey: ['allQuotations'],
      queryFn: async () => {
        const response = await fetchApi<QuotationData[]>({
          url: 'quotations',
          method: 'GET',
        })
        return response
      },
    })
    return { data, isLoading }
  }

  const fetchQuotationDetails = (id: string) => {
    return useQuery({
      queryKey: ['quotationDetails', id],
      queryFn: async () => {
        const response = await fetchApi<QuotationData>({
          url: `quotations/${id}`,
          method: 'GET',
        })
        return response
      },
    })
  }

  return { fetchAllQuotations, fetchQuotationDetails }
}

export default useQuotation
