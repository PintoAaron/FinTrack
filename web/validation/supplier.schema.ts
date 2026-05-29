import { z } from 'zod'

export const basicDetailsSchema = z.object({
  company_name: z.string().min(2, {
    message: 'Company Name is required and should be more than 2 characters ',
  }),
  company_email: z.string().email(),
  company_number: z.string(),
  company_website: z.string(),
  contact_person_name: z.string(),
  contact_person_number: z.string(),
  geographic_scope: z.string(),
})

export const paymentInfoSchema = z.object({
  bank_name: z.string(),
  bank_account_name: z.string(),
  bank_account_number: z.string().transform((v) => v.replace(/\s/g, '')),
  payment_type: z.string(),
})

export const supplierSchema = basicDetailsSchema.merge(paymentInfoSchema)
