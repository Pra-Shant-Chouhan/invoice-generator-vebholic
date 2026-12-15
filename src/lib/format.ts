const moneyFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  signDisplay: 'negative', // no "-₹0.00"
})

const percentFormat = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
  signDisplay: 'negative',
})

/** 123456.5 -> "₹1,23,456.50" */
export function money(value: number): string {
  return moneyFormat.format(value)
}

/** 12.345 -> "12.35%" (takes 0-100, not 0-1) */
export function pct(value: number): string {
  return `${percentFormat.format(value)}%`
}
