import { money } from '@/lib/format'
import { invoiceTotals } from '@/lib/recalc'
import type { LineItem } from '@/lib/types'

export function TotalsList({ items }: { items: readonly LineItem[] }) {
  const totals = invoiceTotals(items)

  return (
    <dl className="ml-auto grid w-full max-w-60 grid-cols-2 gap-y-1 tabular-nums [&>dd]:text-right">
      <dt>Subtotal</dt>
      <dd>{money(totals.subtotal)}</dd>
      <dt>Discount</dt>
      <dd>{money(-totals.discount)}</dd>
      <dt>Tax</dt>
      <dd>{money(totals.tax)}</dd>
      <dt className="border-t pt-1 text-sm font-medium">Total</dt>
      <dd className="border-t pt-1 text-sm font-medium">
        {money(totals.total)}
      </dd>
    </dl>
  )
}
