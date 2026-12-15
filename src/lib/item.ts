import { inputText, money, pct } from './format'
import type { ItemField, LineItem } from './types'

export const INVOICE_FIELDS = [
  { name: 'number', label: 'Invoice number', type: 'text' },
  { name: 'customer', label: 'Customer', type: 'text' },
  { name: 'date', label: 'Date', type: 'date' },
] as const

export const ITEM_FIELDS: readonly {
  name: ItemField
  label: string
  required?: boolean
}[] = [
  { name: 'qty', label: 'Qty' },
  { name: 'price', label: 'Price', required: true },
  { name: 'discountPct', label: 'Disc %' },
  { name: 'discount', label: 'Discount' },
  { name: 'taxPct', label: 'Tax %', required: true },
  { name: 'tax', label: 'Tax' },
  { name: 'total', label: 'Total' },
]

/** Read-only text for one field of an item. */
export function itemText(
  item: LineItem,
  name: ItemField,
  formatMoney: (value: number) => string = money,
): string {
  switch (name) {
    case 'qty':
      return inputText(item.qty)
    case 'discountPct':
    case 'taxPct':
      return pct(item[name])
    default:
      return formatMoney(item[name])
  }
}

export function newItem(): LineItem {
  return {
    id: crypto.randomUUID(),
    qty: 1,
    price: 0,
    discountPct: 0,
    discount: 0,
    taxPct: 0,
    tax: 0,
    total: 0,
  }
}
