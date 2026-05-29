import { z } from 'zod'

export const addNewItemSchema = z.object({
  inventory_id: z.string(),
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
  asset_id: z.string(),
})

export const requisitionNewItemSchema = z.object({
  destination: z.string({
    required_error: 'Destination is required',
  }),
  description: z.string({}),
})
