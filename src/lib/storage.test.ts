import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { recalcItem } from './recalc'
import { EMPTY_COMPANY } from './company'
import {
  COMPANY_KEY,
  loadCompany,
  loadInvoices,
  saveCompany,
  saveInvoices,
  STORAGE_KEY,
} from './storage'
import type { Invoice } from './types'

const invoice: Invoice = {
  id: '1',
  number: 'INV-1',
  customer: 'Acme',
  date: '2026-01-31',
  items: [
    // An unrounded price: 100 / (3 * 0.9 * 1.05)
    recalcItem(
      {
        id: 'a',
        qty: 3,
        price: 0,
        discountPct: 10,
        discount: 0,
        taxPct: 5,
        tax: 0,
        total: 100,
      },
      'total',
    ),
  ],
}

let store: Map<string, string>

beforeEach(() => {
  store = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('storage', () => {
  it('loads what was saved, unrounded', () => {
    saveInvoices([invoice])
    expect(loadInvoices()).toEqual([invoice])
  })
  it('returns [] when nothing is saved', () => {
    expect(loadInvoices()).toEqual([])
  })
  it.each(['{not json', 'null', '{}', '[1]'])('returns [] for %s', (text) => {
    store.set(STORAGE_KEY, text)
    expect(loadInvoices()).toEqual([])
  })
  it('skips an invalid invoice and keeps the rest', () => {
    const bad = { ...invoice, id: '2', items: [] }
    store.set(STORAGE_KEY, JSON.stringify([bad, invoice]))
    expect(loadInvoices()).toEqual([invoice])
  })
  it("doesn't throw when storage is blocked or full", () => {
    const fail = () => {
      throw new Error('blocked')
    }
    vi.stubGlobal('localStorage', { getItem: fail, setItem: fail })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(loadInvoices()).toEqual([])
    expect(() => saveInvoices([invoice])).not.toThrow()
    expect(warn).toHaveBeenCalledOnce()
  })
})

describe('company storage', () => {
  const company = {
    ...EMPTY_COMPANY,
    name: 'My Shop',
    email: 'shop@example.com',
    logo: 'data:image/png;base64,AAAA',
  }

  it('loads what was saved', () => {
    expect(saveCompany(company)).toBe(true)
    expect(loadCompany()).toEqual(company)
  })
  it.each([
    ['missing', null],
    ['corrupt', '{oops'],
    ['invalid', JSON.stringify({ ...company, logo: 'https://example.com/x.png' })],
  ])('returns empty details when data is %s', (_, saved) => {
    if (saved !== null) localStorage.setItem(COMPANY_KEY, saved)
    expect(loadCompany()).toEqual(EMPTY_COMPANY)
  })
  it('reports when storage is full', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    expect(saveCompany(company)).toBe(false)
  })
})
