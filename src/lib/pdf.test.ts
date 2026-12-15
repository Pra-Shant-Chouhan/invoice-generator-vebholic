import { describe, expect, it } from 'vitest'
import { EMPTY_COMPANY } from './company'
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

const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGNgYPjfAMIACwEC/2HyYoAAAAAASUVORK5CYII='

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
      '31-Jan-2026',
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
  it('leaves out company parts that are not set', async () => {
    const text = (await buildInvoicePdf(invoice)).output()
    expect(text).not.toContain('Authorised signatory')
    expect(text).not.toContain('GSTIN')
    expect(text).not.toContain('/Subtype /Image')
  })
  it('contains the company details, logo and signature', async () => {
    const text = (
      await buildInvoicePdf(invoice, {
        ...EMPTY_COMPANY,
        name: 'My Shop',
        address: '1 MG Road\nPune',
        gstin: '27ABCDE1234F1Z5',
        logo: PNG,
        signature: PNG,
      })
    ).output()
    for (const expected of [
      'My Shop',
      '1 MG Road',
      'Pune',
      'GSTIN: 27ABCDE1234F1Z5',
      'Authorised signatory',
    ]) {
      expect(text).toContain(`(${expected})`)
    }
    expect(text).toContain('/Subtype /Image')
  })
  it('continues on more pages when there are many items', async () => {
    const items = Array.from({ length: 60 }, (_, i) => item(String(i), 1, 5))
    const doc = await buildInvoicePdf({ ...invoice, items })
    expect(doc.getNumberOfPages()).toBeGreaterThan(1)
  })
})
