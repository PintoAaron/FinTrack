import { z } from 'zod'

export const addNewPurchaseItemSchema = z.object({
  inventory_name: z.string(),
  quantity: z.preprocess(
    (value) => {
      if (typeof value === 'string' && value === '') {
        return 0
      }
      return parseInt(value as string)
    },
    z.number({
      required_error: 'Input cannot be left blank',
    })
  ),
  technical_specification: z.string(),
  asset_name: z.string(),
})

export const purchaseNewItemSchema = z.object({
  description: z.string({}),
})

export const purchaseOrderItemReceivedSchema = z.object({
  quantity: z.string(),
})
