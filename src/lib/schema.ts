import { z } from 'zod'
import type { Company, Invoice, LineItem } from './types'

const amount = z
  .number({ error: 'Enter a number' })
  .min(0, 'Must be 0 or more')
const percent = amount.max(100, 'Must be 100 or less')

/** An empty number input counts as 0, so 0 means "not filled in". */
const required = (label: string) =>
  z
    .number({ error: 'Enter a number' })
    .min(0, 'Must be more than 0')
    .refine((value) => value !== 0, `${label} is required`)

export const itemSchema: z.ZodType<LineItem, LineItem> = z
  .object({
    id: z.string(),
    qty: z.number({ error: 'Enter a number' }).min(1, 'Must be 1 or more'),
    price: required('Price'),
    discountPct: percent,
    discount: amount,
    taxPct: required('Tax %').max(100, 'Must be 100 or less'),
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

const numberKey = (number: string) => number.trim().toLowerCase()

/** Invoice schema that also rejects a number used by one of `others`. */
export function uniqueInvoiceSchema(
  others: readonly Invoice[],
): z.ZodType<Invoice, Invoice> {
  const taken = new Set(others.map(({ number }) => numberKey(number)))

  return z.object({
    id: z.string(),
    number: z
      .string()
      .trim()
      .min(1, 'Invoice number is required')
      .refine((number) => !taken.has(numberKey(number)), {
        error: 'Invoice number is already used',
      }),
    customer: z.string().trim().min(1, 'Customer is required'),
    date: z.iso.date('Enter a valid date'),
    items: z.array(itemSchema).min(1, 'Add at least one item'),
  })
}

/** Checks one invoice on its own, without the unique number rule. */
export const invoiceSchema = uniqueInvoiceSchema([])

const image = z.union([
  z.literal(''),
  z.string().startsWith('data:image/png;base64,', 'Choose an image'),
])

/** Every field is optional; email and GSTIN are checked only if filled in. */
export const companySchema: z.ZodType<Company, Company> = z.object({
  name: z.string().trim(),
  address: z.string().trim(),
  phone: z.string().trim(),
  email: z
    .string()
    .trim()
    .refine((value) => value === '' || z.email().safeParse(value).success, {
      error: 'Enter a valid email',
    }),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[\dA-Z])?$/, 'Enter a valid GSTIN'),
  logo: image,
  signature: image,
})
