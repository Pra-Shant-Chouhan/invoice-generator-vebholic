import { describe, expect, it } from 'vitest'
import { buildInvoicePdf, invoiceFileName } from './pdf'
import { recalcItem } from './recalc'
import type { Invoice, LineItem } from './types'

const item = (id: string, qty: number, price: number): LineItem =>
  recalcItem(
    { id, qty, price, discountPct: 10, discount: 0, taxPct: 18, tax: 0, total: 0 },
    'price',
  )
const invoice: Invoice = {
  id: '1',
  number: 'INV-1',
  customer: 'Acme Ltd',
  date: '2026-01-31',
  items: [item('a', 2, 100), item('b', 1, 100000)],
}

describe('invoiceFileName', () => {
  it.each([
    ['INV-1', 'invoice-INV-1.pdf'],
    ['2026/01 #7', 'invoice-2026-01-7.pdf'],
    ['../x', 'invoice-x.pdf'],
    ['///', 'invoice.pdf'],
  ])('%s -> %s', (number, expected) => {
    expect(invoiceFileName(number)).toBe(expected)
  })
})

describe('buildInvoicePdf', () => {
  it('contains the details, every item and the totals', async () => {
    const text = (await buildInvoicePdf(invoice)).output()
    for (const expected of [
      'INV-1',
      'Acme Ltd',
      '2026-01-31',
      '212.40',
      '1,06,200.00',
      'INR 1,00,200.00',
      '-INR 10,020.00',
      'INR 16,232.40',
      'INR 1,06,412.40',
    ]) {
      expect(text).toContain(`(${expected})`)
    }
  })
  it('continues on more pages when there are many items', async () => {
    const items = Array.from({ length: 60 }, (_, i) => item(String(i), 1, 5))
    const doc = await buildInvoicePdf({ ...invoice, items })
    expect(doc.getNumberOfPages()).toBeGreaterThan(1)
  })
})
