import type { InvoiceTotals, ItemField, LineItem } from './types'

/** Divides, or returns `previous` when the divisor is 0. */
function divideOr(previous: number, dividend: number, divisor: number): number {
  return divisor === 0 ? previous : dividend / divisor
}

/**
 * Returns a copy of `item` with every field that depends on `changed` updated.
 * `item` must already hold the new value of `changed`, which is never altered.
 * Values are not rounded.
 */
export function recalcItem(item: LineItem, changed: ItemField): LineItem {
  const next = { ...item }

  if (changed === 'total') {
    const factor =
      next.qty * (1 - next.discountPct / 100) * (1 + next.taxPct / 100)
    next.price = divideOr(next.price, next.total, factor)
  }

  const subtotal = next.qty * next.price
  if (changed === 'discount') {
    next.discountPct = divideOr(
      next.discountPct,
      next.discount * 100,
      subtotal,
    )
  } else {
    next.discount = (subtotal * next.discountPct) / 100
  }

  const taxable = subtotal - next.discount
  if (changed === 'tax') {
    next.taxPct = divideOr(next.taxPct, next.tax * 100, taxable)
  } else {
    next.tax = (taxable * next.taxPct) / 100
  }

  if (changed !== 'total') {
    next.total = taxable + next.tax
  }

  return next
}

export function invoiceTotals(items: readonly LineItem[]): InvoiceTotals {
  return items.reduce<InvoiceTotals>(
    (sum, item) => ({
      subtotal: sum.subtotal + item.qty * item.price,
      discount: sum.discount + item.discount,
      tax: sum.tax + item.tax,
      total: sum.total + item.total,
    }),
    { subtotal: 0, discount: 0, tax: 0, total: 0 },
  )
}
