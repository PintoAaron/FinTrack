import { z } from 'zod'

export const requestItemSchema = z.object({
  itemName: z.string().min(1, 'Item name is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.number().min(0, 'Rate must be non-negative'),
  amount: z.number(),
  inventory_id: z.number(),
})

export const purchaseOrderSchema = z.object({
  supplier_id: z.string().min(1, 'Supplier is required'),
  tax: z
    .number()
    .min(0, 'Tax must be non-negative')
    .max(100, 'Tax cannot exceed 100%'),
  deliveryDate: z.date({
    required_error: 'Delivery date is required',
  }),
  shippingMethod: z.string().min(1, 'Shipping method is required'),
  shippingTerms: z
    .string()
    .max(250, 'Shipping terms cannot exceed 250 characters'),
  requestItems: z
    .array(requestItemSchema)
    .min(1, 'At least one item is required'),
})

export type PurchaseOrderSchema = z.infer<typeof purchaseOrderSchema>

export interface IUpdateQuotationData {
  purchase_request_id: number
  supplier_id: number
  delivery_date: string
  shipping_method: string
  shipping_terms: string
  tax: number
  total_amount: number
  comments?: string
  items: Array<{
    inventory_id: number
    quantity: number
    rate: number
    amount: number
  }>
  status: string
}
