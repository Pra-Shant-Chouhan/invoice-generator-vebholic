import { describe, expect, it } from 'vitest'
import { formatDate, parseDate } from './format'

describe('formatDate', () => {
  it.each([
    ['2026-01-31', '31-Jan-2026'],
    ['2026-09-05', '05-Sep-2026'],
    ['', ''],
    ['31/13/2026', '31/13/2026'],
  ])('%s -> %s', (iso, expected) => {
    expect(formatDate(iso)).toBe(expected)
  })
})

describe('parseDate', () => {
  it.each([
    ['31-Jan-2026', '2026-01-31'],
    ['5 sep 2026', '2026-09-05'],
    ['05/09/2026', '2026-09-05'],
    ['31-01-2026', '2026-01-31'],
    ['2026-01-31', '2026-01-31'],
    ['29-Feb-2028', '2028-02-29'],
  ])('%s -> %s', (text, expected) => {
    expect(parseDate(text)).toBe(expected)
  })
  it.each([
    '', 'abc', '31-Jan', '31-Jan-26', '29-Feb-2026', '31-Apr-2026',
    '01/13/2026', '01/00/2026', '00-Jan-2026', '10-Foo-2026',
  ])('rejects "%s"', (text) => {
    expect(parseDate(text)).toBeNull()
  })
})
