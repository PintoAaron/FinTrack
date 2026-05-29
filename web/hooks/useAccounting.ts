import { PayableData, ReceivableData } from '@/@types/table.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'

const useAccounting = () => {
  const getPayables = useQuery({
    queryKey: ['payables'],
    queryFn: async () => {
      const response = await fetchApi<PayableData[]>({
        url: 'account-payables',
        method: 'GET',
      })
      return response
    },
  })

  const getReceivables = useQuery({
    queryKey: ['receivables'],
    queryFn: async () => {
      const response = await fetchApi<ReceivableData[]>({
        url: 'account-receivables',
        method: 'GET',
      })
      return response
    },
  })

  return { getPayables, getReceivables }
}

export const usePayableByID = (id: number) => {
  return useQuery({
    queryKey: ['get-payable-id', id],
    queryFn: async () => {
      const response = await fetchApi<PayableData>({
        url: `account-payables/${id}`,
        method: 'GET',
      })
      return response
    },
  })
}

export const useReceivableByID = (id: number) => {
  return useQuery({
    queryKey: ['get-receivable-id', id],
    queryFn: async () => {
      const response = await fetchApi<ReceivableData>({
        url: `account-receivables/${id}`,
        method: 'GET',
      })
      return response
    },
  })
}

export default useAccounting
