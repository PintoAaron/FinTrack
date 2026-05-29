import { z } from 'zod'

export const storageSchema = z.object({
  name: z.string().min(2, {
    message: 'Storage Name is Required and should be more than 2 characters',
  }),
  storage_type: z.string(),
  location: z.string().min(1),
  town: z.string().min(1),
})
