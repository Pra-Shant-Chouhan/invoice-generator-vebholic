import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { money } from '@/lib/format'
import { invoiceTotals } from '@/lib/recalc'
import type { Invoice } from '@/lib/types'

export function InvoiceGrid({ invoices }: { invoices: Invoice[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Number</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Items</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell>{invoice.number}</TableCell>
            <TableCell>{invoice.customer}</TableCell>
            <TableCell>{invoice.date}</TableCell>
            <TableCell className="text-right">{invoice.items.length}</TableCell>
            <TableCell className="text-right tabular-nums">
              {money(invoiceTotals(invoice.items).total)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
