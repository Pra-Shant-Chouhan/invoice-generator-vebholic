import { z } from 'zod'
import type { Invoice, LineItem } from './types'

const amount = z
  .number({ error: 'Enter a number' })
  .min(0, 'Must be 0 or more')
const percent = amount.max(100, 'Must be 100 or less')

export const itemSchema: z.ZodType<LineItem, LineItem> = z
  .object({
    id: z.string(),
    qty: z.number({ error: 'Enter a number' }).min(1, 'Must be 1 or more'),
    price: amount,
    discountPct: percent,
    discount: amount,
    taxPct: percent,
    tax: amount,
    total: amount,
  })
  // A total typed on a 100%-discounted item can't be turned into a price, so
  // it stays out of step with the other fields. Reject it instead of saving it.
  .refine(
    ({ qty, price, discount, tax, total }) =>
      Math.abs(qty * price - discount + tax - total) < 0.005,
    { path: ['total'], error: "Total doesn't match the other fields" },
  )

export const invoiceSchema: z.ZodType<Invoice, Invoice> = z.object({
  id: z.string(),
  number: z.string().trim().min(1, 'Invoice number is required'),
  customer: z.string().trim().min(1, 'Customer is required'),
  date: z.iso.date('Enter a valid date'),
  items: z.array(itemSchema).min(1, 'Add at least one item'),
})
