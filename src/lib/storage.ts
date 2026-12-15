import { invoiceSchema } from './schema'
import type { Invoice } from './types'

export const STORAGE_KEY = 'invoices'

/** Saved invoices. Skips any that are invalid; never throws. */
export function loadInvoices(): Invoice[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    return saved.flatMap((value) => {
      const result = invoiceSchema.safeParse(value)
      return result.success ? [result.data] : []
    })
  } catch {
    return [] // corrupt JSON, or storage is blocked
  }
}

/** Never throws: if storage is full or blocked, the app works without it. */
export function saveInvoices(invoices: readonly Invoice[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices))
  } catch (error) {
    console.warn('Could not save invoices', error)
  }
}
