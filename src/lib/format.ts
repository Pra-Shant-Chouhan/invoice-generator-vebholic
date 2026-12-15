const moneyFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

const amountFormat = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const percentFormat = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

const inputFormat = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
  useGrouping: false,
})

/** Turns values that would display as "-0" into 0. */
function dropNegativeZero(value: number): number {
  return Math.abs(value) < 0.005 ? 0 : value
}

/** 123456.5 -> "₹1,23,456.50" */
export function money(value: number): string {
  return moneyFormat.format(dropNegativeZero(value))
}

/** 123456.5 -> "1,23,456.50" */
export function amount(value: number): string {
  return amountFormat.format(dropNegativeZero(value))
}

/** 123456.5 -> "INR 1,23,456.50", for PDF fonts, which have no "₹". */
export function moneyCode(value: number): string {
  const text = `INR ${amount(Math.abs(value))}`
  return dropNegativeZero(value) < 0 ? `-${text}` : text
}

/** 12.345 -> "12.35%" (takes 0-100, not 0-1) */
export function pct(value: number): string {
  return `${percentFormat.format(dropNegativeZero(value))}%`
}

/** Text for an editable number input: at most 2 decimals, no grouping. */
export function inputText(value: number): string {
  return inputFormat.format(dropNegativeZero(value))
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

/** "2026-01-31" -> "31-Jan-2026". Returns any other text unchanged. */
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  const month = match && MONTHS[Number(match[2]) - 1]
  return month ? `${match[3]}-${month}-${match[1]}` : iso
}

/**
 * Reads a day-first date ("31-Jan-2026", "31/01/2026") or an ISO date, and
 * returns it as yyyy-mm-dd, or null if it isn't a real date.
 */
export function parseDate(text: string): string | null {
  const parts = text.trim().split(/[-/.\s]+/)
  if (parts.length !== 3) return null
  const [day, month, year] = parts[0].length === 4 ? parts.reverse() : parts
  if (!/^\d{1,2}$/.test(day) || !/^\d{4}$/.test(year)) return null

  const monthNumber = /^\d{1,2}$/.test(month)
    ? Number(month)
    : MONTHS.findIndex((name) => name.toLowerCase() === month.toLowerCase()) + 1
  const daysInMonth = new Date(Date.UTC(Number(year), monthNumber, 0)).getUTCDate()
  if (monthNumber < 1 || monthNumber > 12) return null
  if (Number(day) < 1 || Number(day) > daysInMonth) return null

  return `${year}-${String(monthNumber).padStart(2, '0')}-${day.padStart(2, '0')}`
}
