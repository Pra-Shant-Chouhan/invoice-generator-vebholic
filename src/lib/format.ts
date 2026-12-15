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
