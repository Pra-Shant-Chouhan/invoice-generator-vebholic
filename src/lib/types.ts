export interface LineItem {
  id: string
  qty: number
  price: number
  discountPct: number
  discount: number
  taxPct: number
  tax: number
  total: number
}

/** The 7 editable fields of a line item. */
export type ItemField = Exclude<keyof LineItem, 'id'>

export interface Invoice {
  id: string
  number: string
  customer: string
  /** ISO date, yyyy-mm-dd */
  date: string
  items: LineItem[]
}

export interface InvoiceTotals {
  subtotal: number
  discount: number
  tax: number
  total: number
}

/** The user's own business, shown on every invoice. Empty means not set. */
export interface Company {
  name: string
  address: string
  phone: string
  email: string
  gstin: string
  /** PNG data URL */
  logo: string
  /** PNG data URL */
  signature: string
}
