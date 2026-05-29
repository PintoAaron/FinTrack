import { z } from 'zod'

export const inoviceItemSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  quantity: z.preprocess(
    (val) => (typeof val === 'string' ? Number(val) : val),
    z
      .number()
      .min(0, 'Amount must be greater than 0')
      .finite('Amount must be a finite number')
      .refine((val) => !isNaN(val), {
        message: 'Amount must be a valid number',
      })
  ),
  unit_price: z.preprocess(
    (val) => (typeof val === 'string' ? Number(val) : val),
    z
      .number()
      .min(0, 'Amount must be greater than 0')
      .finite('Amount must be a finite number')
      .refine((val) => !isNaN(val), {
        message: 'Amount must be a valid number',
      })
  ),
  amount: z.number().min(0, 'Amount must be greater than or equal to 0'),
})

export const newInvoiceSchema = z.object({
  client_id: z
    .string({
      required_error: 'Client is required',
    })
    .min(1, 'Client is required'),
  summary: z.string(),
})
