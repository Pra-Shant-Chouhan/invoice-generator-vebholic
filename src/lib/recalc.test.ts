import { describe, expect, it } from 'vitest'
import { invoiceTotals, recalcItem } from './recalc'
import type { ItemField, LineItem } from './types'

// subtotal 200, taxable 180
const base: LineItem = {
  id: 'a',
  qty: 2,
  price: 100,
  discountPct: 10,
  discount: 20,
  taxPct: 5,
  tax: 9,
  total: 189,
}

function edit(field: ItemField, value: number, item = base): LineItem {
  return recalcItem({ ...item, [field]: value }, field)
}

function expectItem(actual: LineItem, expected: Partial<LineItem>) {
  const want = { ...base, ...expected }
  expect(actual.id).toBe(want.id)
  for (const key of Object.keys(want) as (keyof LineItem)[]) {
    if (key !== 'id') expect(actual[key], key).toBeCloseTo(want[key], 8)
  }
}

describe('recalcItem: forward', () => {
  it('qty', () => {
    expectItem(edit('qty', 4), { qty: 4, discount: 40, tax: 18, total: 378 })
  })
  it('price', () => {
    expectItem(edit('price', 50), {
      price: 50,
      discount: 10,
      tax: 4.5,
      total: 94.5,
    })
  })
  it('discountPct', () => {
    expectItem(edit('discountPct', 50), {
      discountPct: 50,
      discount: 100,
      tax: 5,
      total: 105,
    })
  })
  it('taxPct', () => {
    expectItem(edit('taxPct', 20), { taxPct: 20, tax: 36, total: 216 })
  })
  it('does not mutate its input or round', () => {
    const input = { ...base, qty: 1, price: 0.333 }
    const copy = { ...input }
    expect(recalcItem(input, 'price').discount).toBeCloseTo(0.0333, 10)
    expect(input).toEqual(copy)
  })
})

describe('recalcItem: backward', () => {
  it('discount -> discountPct, tax, total', () => {
    expectItem(edit('discount', 50), {
      discount: 50,
      discountPct: 25,
      tax: 7.5,
      total: 157.5,
    })
  })
  it('tax -> taxPct, total', () => {
    expectItem(edit('tax', 18), { tax: 18, taxPct: 10, total: 198 })
  })
  it('total -> price, discount, tax', () => {
    expectItem(edit('total', 378), {
      total: 378,
      price: 200,
      discount: 40,
      tax: 18,
    })
  })
})

describe('recalcItem: zero guards', () => {
  it('discount keeps discountPct when the subtotal is 0', () => {
    expect(edit('discount', 5, edit('price', 0)).discountPct).toBe(10)
  })
  it('tax keeps taxPct when the taxable amount is 0', () => {
    expect(edit('tax', 5, edit('discountPct', 100)).taxPct).toBe(5)
  })
  it.each([
    ['qty is 0', edit('qty', 0)],
    ['discount is 100%', edit('discountPct', 100)],
  ])('total keeps price when %s', (_, item) => {
    const result = edit('total', 50, item)
    expect(result.price).toBe(100)
    expect(result.total).toBe(50)
  })
  it('recovers after a zero price', () => {
    expectItem(edit('price', 100, edit('price', 0)), {})
  })
})

describe('invoiceTotals', () => {
  it('sums every item', () => {
    const totals = invoiceTotals([base, edit('qty', 4)])
    expect(totals.subtotal).toBeCloseTo(600)
    expect(totals.discount).toBeCloseTo(60)
    expect(totals.tax).toBeCloseTo(27)
    expect(totals.total).toBeCloseTo(567)
  })
  it('is all zeros for no items', () => {
    expect(invoiceTotals([])).toEqual({
      subtotal: 0,
      discount: 0,
      tax: 0,
      total: 0,
    })
  })
})
