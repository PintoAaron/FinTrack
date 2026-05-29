import { z } from 'zod'

export const addNewInventoryCategorySchema = z.object({
  inventory_category_name: z.string(),
})

export const inventoryBasicSchema = z.object({
  inventory_name: z.string().min(2, {
    message: 'Inventory Name is required and should be more than 2 characters',
  }),
  inventory_cat_id: z
    .string()
    .min(1, { message: 'Inventory Category is required' }),
  part_number: z.string().min(2, {
    message: 'Part Number is required and should be more than 2 characters',
  }),
  unit: z.enum(['Joints', 'Units', 'Pieces', 'Litres']),
  dimension_unit: z.enum(['cm', 'in']),
  weight: z
    .string()
    .optional()
    .refine(
      (value) =>
        !value || (/^\d+(\.\d{1,2})?$/.test(value) && parseFloat(value) >= 0),
      {
        message:
          'Please enter a valid non-negative number with up to two decimal places.',
      }
    )
    .transform((value) => (value ? parseFloat(value).toFixed(2) : undefined)),
  weight_unit: z.enum(['kg', 'lb']),
  brand: z.string(),
  dimensions: z.string(),
  supplier_id: z.string(),
  description: z.string().max(250),
})

export const locationSchema = z.object({
  location_id: z.string().min(1, 'Location is required'),
  cost_currency: z.enum(['GHC', 'USD']),
  cost_price: z
    .string()
    .min(1, { message: 'Cost price is required' })
    .refine(
      (value) => /^\d+(\.\d{1,2})?$/.test(value) && parseFloat(value) >= 0,
      {
        message:
          'Please enter a valid non-negative number with up to two decimal places.',
      }
    )
    .transform((value) => parseFloat(value).toFixed(2)),
  quantity: z.preprocess(
    (value) => (typeof value === 'string' ? Number(value) : value),
    z.number().min(0, { message: 'Quantity must be a non-negative number' })
  ),
  min_level: z.preprocess(
    (value) => (typeof value === 'string' ? Number(value) : value),
    z.number().min(0, { message: 'Min Level must be a non-negative number' })
  ),
  max_level: z.preprocess(
    (value) => (typeof value === 'string' ? Number(value) : value),
    z.number().min(0, { message: 'Max Level must be a non-negative number' })
  ),
})

export const inventorySchema = inventoryBasicSchema.merge(locationSchema).merge(
  z.object({
    images: z
      .array(z.instanceof(File))
      .max(4, 'You can only upload a maximum of 4 images.')
      .optional(),
  })
)

export const refinedInventorySchema = inventorySchema.refine(
  (data) => data.max_level > data.min_level,
  {
    message: 'Max Level must be greater than Min Level',
    path: ['max_level'],
  }
)
