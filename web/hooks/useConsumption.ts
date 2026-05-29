import { ApiError } from '@/@types/general.types'
import { ConsumptionPayload } from '@/@types/requisition.types'
import { fetchApi } from '@/utils/lib/fetch-client'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

const useConsumption = () => {
  const queryClient = getQueryClient()

  // Request for new sheet
  const { mutateAsync: addNewSheet } = useMutation({
    mutationFn: async ({
      data,
      requestId,
    }: {
      data: ConsumptionPayload
      requestId: number
    }) => {
      try {
        const promiseFunc = fetchApi({
          url: `requisitions/${requestId}/consumption`,
          method: 'POST',
          body: JSON.stringify(data),
        })
        toast.promise(promiseFunc, {
          loading: 'Adding consumption sheet...',
          success: 'Consumption Sheet Added Successfully',
          error: 'Failed to add consumption sheet',
        })
        //  setOpen(false)
        const res = await promiseFunc
        return res
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to add sheet')
        throw error
      }
    },
    onSettled: async () => {
      queryClient.invalidateQueries({ queryKey: ['get-requisition-request'] })
    },
  })

  const mutationForEditingConsumption = useMutation({
    mutationFn: async ({
      requestId,
      consumptionId,
      data,
    }: {
      requestId: number
      consumptionId: number
      data: ConsumptionPayload
    }) => {
      try {
        const promiseFunc = fetchApi({
          url: `requisitions/${requestId}/consumption/${consumptionId}`,
          method: 'PUT',
          body: JSON.stringify(data),
        })
        toast.promise(promiseFunc, {
          loading: 'Applying changes...',
          success: 'Consumption Sheet Edited Successfully',
          error: 'Failed to edit consumption sheet',
        })
        const res = await promiseFunc
        return res
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to edit')
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['get-requisition-request'] })
    },
  })

  const mutationForConsumptionDeletion = useMutation({
    mutationFn: async ({
      requestId,
      consumptionId,
    }: {
      requestId: number
      consumptionId: number
    }) => {
      try {
        const promiseFunc = fetchApi({
          url: `requisitions/${requestId}/consumption/${consumptionId}`,
          method: 'DELETE',
        })
        toast.promise(promiseFunc, {
          loading: 'Deleting sheet...',
          success: 'Consumption Sheet Deleted Successfully',
          error: 'Failed to delete consumption sheet',
        })
        const res = await promiseFunc
        return res
      } catch (error) {
        const apiError = error as ApiError
        toast.error(apiError.message || 'Failed to delete')
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['get-requisition-request'] })
    },
  })

  return {
    mutationForEditingConsumption,
    addNewSheet,
    mutationForConsumptionDeletion,
  }
}

export default useConsumption
