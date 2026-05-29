import { ImageValidationOptions, ValidationError } from '@/@types/general.types'
import { z } from 'zod'

export const addNewAssetCategorySchema = z.object({
  asset_category_name: z.string(),
})

export const basicDetailsSchema = z.object({
  asset_cat_id: z.string().min(1, { message: 'Asset Category is requried' }),
  asset_name: z.string().min(1),
  asset_user: z.string().min(2, {
    message: 'Asset username is required and should be more than 2 characters',
  }),
  asset_id: z
    .string()
    .min(4, { message: 'ID of asset should be more than four characters' }),
  manufacturer: z
    .string()
    .min(2, 'Manufacturer is required and must be least two characters'),
  brand: z.string(),
  description: z.string().max(250),
})

export const purchaseInfoSchema = z.object({
  supplier_id: z.string(),
  cost_currency: z.enum(['GHC', 'USD']),
  cost_price: z
    .string()
    .min(1, { message: 'Cost price is required' })
    .refine((value) => /^\d+(\.\d{1,2})?$/.test(value), {
      message: 'Please enter a valid number with up to two decimal places.',
    })
    .transform((value) => parseFloat(value).toFixed(2)),
  purchase_date: z
    .union([z.string(), z.date()])
    .transform((value) =>
      typeof value === 'string'
        ? new Date(value).toISOString()
        : value.toISOString()
    ),
})

export const assetSchema = basicDetailsSchema.merge(purchaseInfoSchema)

export const validateImage = async (
  file: File,
  options: ImageValidationOptions = {}
): Promise<ValidationError | null> => {
  const {
    maxSizeInMB = 5,
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp'],
  } = options

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      message: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`,
      file,
    }
  }

  // Check file size
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024
  if (file.size > maxSizeInBytes) {
    return {
      message: `File size must be less than ${maxSizeInMB}MB`,
      file,
    }
  }

  return null
}

export const validateMultipleImages = async (
  files: File[],
  options: ImageValidationOptions = {}
): Promise<ValidationError[]> => {
  const errors: ValidationError[] = []

  for (const file of files) {
    const error = await validateImage(file, options)
    if (error) {
      errors.push(error)
    }
  }

  return errors
}
