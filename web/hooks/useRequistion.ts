import { ApiError, IRequisition, REQUEST_STATUS } from '@/@types/general.types'
import { IUpdateRequisition } from '@/@types/requisition.types'
import { RequisitionData } from '@/@types/table.types'
import { fetchApi } from '@/utils/lib/fetch-client'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

const useRequistion = () => {
  const queryClient = getQueryClient()
  const router = useRouter()

  const { data, isLoading } = useQuery({
    queryKey: ['requisition'],
    queryFn: async () => {
      const response = await fetchApi<IRequisition[]>({
        url: 'requisitions',
        method: 'GET',
      })
      return response
    },
    select(data) {
      const res: RequisitionData[] = data.map(
        ({
          id,
          status,
          created_at,
          destination,
          description,
          user,
          displayname,
        }) => ({
          id,
          status,
          destination: destination.name,
          displayname,
          created_at,
          description,
          user_name: user.user_name,
        })
      )
      return res
    },
  })

  const approveRejectRequest = useMutation({
    mutationKey: ['approve-reject-request'],
    mutationFn: async ({
      status,
      requistionId,
      data,
    }: {
      status: REQUEST_STATUS
      data: IUpdateRequisition
      requistionId: number
    }) => {
      try {
        const promiseFunc = fetchApi({
          url: `requisitions/${requistionId}`,
          method: 'PUT',
          body: JSON.stringify(data),
        })
        toast.promise(promiseFunc, {
          success: `${status} successfully`,
          loading: `Completing request...`,
        })
        const res = await promiseFunc
        return res
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to Approve')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['requisition'] })
    },
    onSuccess: () => {
      router.push('/requisition')
    },
  })

  return { data, isLoading, approveRejectRequest }
}

export default useRequistion
