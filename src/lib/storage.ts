import { EMPTY_COMPANY } from './company'
import { companySchema, invoiceSchema } from './schema'
import type { Company, Invoice } from './types'

export const STORAGE_KEY = 'invoices'
export const COMPANY_KEY = 'company'

/** Parsed JSON, or null if it is missing, corrupt, or storage is blocked. */
function load(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

/** Returns false if storage is full or blocked. */
function save(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn(`Could not save ${key}`, error)
    return false
  }
}

/** Saved invoices. Skips any that are invalid; never throws. */
export function loadInvoices(): Invoice[] {
  const saved = load(STORAGE_KEY)
  if (!Array.isArray(saved)) return []
  return saved.flatMap((value) => {
    const result = invoiceSchema.safeParse(value)
    return result.success ? [result.data] : []
  })
}

/** Never throws: if storage is full or blocked, the app works without it. */
export function saveInvoices(invoices: readonly Invoice[]): void {
  save(STORAGE_KEY, invoices)
}

/** Saved company details, or empty ones; never throws. */
export function loadCompany(): Company {
  return companySchema.safeParse(load(COMPANY_KEY)).data ?? EMPTY_COMPANY
}

/** Returns false if the details could not be saved. */
export function saveCompany(company: Company): boolean {
  return save(COMPANY_KEY, company)
}
