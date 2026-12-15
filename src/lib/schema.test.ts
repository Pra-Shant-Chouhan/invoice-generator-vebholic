import { describe, expect, it } from 'vitest'
import { inputText, money, pct } from './format'
import { recalcItem } from './recalc'
import { EMPTY_COMPANY } from './company'
import { companySchema, invoiceSchema, uniqueInvoiceSchema } from './schema'
import type { Invoice, LineItem } from './types'

const item: LineItem = {
  id: 'a',
  qty: 2,
  price: 100,
  discountPct: 10,
  discount: 20,
  taxPct: 5,
  tax: 9,
  total: 189,
}
const invoice: Invoice = {
  id: '1',
  number: 'INV-1',
  customer: 'Acme',
  date: '2026-01-31',
  items: [item],
}
const isValid = (value: Invoice) => invoiceSchema.safeParse(value).success
const withItem = (patch: Partial<LineItem>) => ({
  ...invoice,
  items: [{ ...item, ...patch }],
})

describe('invoiceSchema', () => {
  it('accepts a valid invoice', () => {
    expect(isValid(invoice)).toBe(true)
  })
  it('accepts unrounded recalculated values', () => {
    const edited = recalcItem({ ...item, qty: 3, total: 100 }, 'total')
    expect(isValid(withItem(edited))).toBe(true)
  })
  it.each([
    ['no items', { ...invoice, items: [] }],
    ['blank customer', { ...invoice, customer: ' ' }],
    ['bad date', { ...invoice, date: '' }],
    ['qty below 1', withItem(recalcItem({ ...item, qty: 0 }, 'qty'))],
    ['negative price', withItem(recalcItem({ ...item, price: -1 }, 'price'))],
    [
      'percent over 100',
      withItem(recalcItem({ ...item, taxPct: 101 }, 'taxPct')),
    ],
    ['NaN', withItem({ price: NaN })],
    ['total out of step', withItem({ total: 50 })],
  ])('rejects %s', (_, value) => {
    expect(isValid(value)).toBe(false)
  })
  it.each([
    ['price', 'Price is required'],
    ['taxPct', 'Tax % is required'],
  ] as const)('requires %s', (name, message) => {
    const value = withItem(recalcItem({ ...item, [name]: 0 }, name))
    const issues = invoiceSchema.safeParse(value).error?.issues
    expect(issues).toMatchObject([{ path: ['items', 0, name], message }])
  })
})

describe('uniqueInvoiceSchema', () => {
  const schema = uniqueInvoiceSchema([{ ...invoice, id: '2' }])

  it.each(['INV-1', ' inv-1 '])('rejects the used number "%s"', (number) => {
    // The blank customer checks that both errors are reported together.
    const value = { ...invoice, number, customer: '' }
    expect(schema.safeParse(value).error?.issues).toMatchObject([
      { path: ['number'], message: 'Invoice number is already used' },
      { path: ['customer'], message: 'Customer is required' },
    ])
  })
  it('accepts an unused number', () => {
    expect(schema.safeParse({ ...invoice, number: 'INV-2' }).success).toBe(true)
  })
})

describe('format', () => {
  it('rounds for display', () => {
    expect(money(123456.5)).toBe('₹1,23,456.50')
    expect(money(-0.001)).toBe('₹0.00')
    expect(pct(33.33333)).toBe('33.33%')
    expect(inputText(33.33333)).toBe('33.33')
    expect(inputText(1234.555)).toBe('1234.56')
    expect(inputText(-0.001)).toBe('0')
  })
})

describe('companySchema', () => {
  const isValid = (changes: object) =>
    companySchema.safeParse({ ...EMPTY_COMPANY, ...changes }).success

  it('accepts empty details', () => expect(isValid({})).toBe(true))
  it('checks email and GSTIN only when filled in', () => {
    expect(isValid({ email: 'a@example.com', gstin: '27abcde1234f1z5' })).toBe(true)
    expect(isValid({ email: 'nope' })).toBe(false)
    expect(isValid({ gstin: '123' })).toBe(false)
  })
})
