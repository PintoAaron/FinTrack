import { z } from 'zod'

export const accountSettingsSchema = z.object({
  fiscal_year_start: z
    .union([z.string(), z.date()])
    .transform((value) =>
      typeof value === 'string'
        ? new Date(value).toISOString()
        : value.toISOString()
    ),
  fiscal_year_end: z
    .union([z.string(), z.date()])
    .transform((value) =>
      typeof value === 'string'
        ? new Date(value).toISOString()
        : value.toISOString()
    ),
  currency: z.string({ required_error: 'Currency is required' }),
})

export const receivableSettingsSchema = z.object({
  receivable_invoice_prefix: z
    .string()
    .min(1, { message: 'Prefix is required' }),
})

export const payableSettingsSchema = z.object({
  payable_invoice_prefix: z.string().min(1, { message: 'Prefix is required' }),
})
