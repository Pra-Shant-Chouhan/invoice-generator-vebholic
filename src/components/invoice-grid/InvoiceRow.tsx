import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { money } from '@/lib/format'
import { invoiceTotals } from '@/lib/recalc'
import type { Invoice } from '@/lib/types'
import { DownloadButton } from './DownloadButton'
import { InvoiceView } from './InvoiceView'

interface InvoiceRowProps {
  invoice: Invoice
  canEdit: boolean
  onEdit: () => void
  onDelete: () => void
}

export function InvoiceRow({
  invoice,
  canEdit,
  onEdit,
  onDelete,
}: InvoiceRowProps) {
  function confirmDelete() {
    if (window.confirm(`Delete invoice ${invoice.number}?`)) onDelete()
  }

  return (
    <TableRow>
      <TableCell>{invoice.number}</TableCell>
      <TableCell>{invoice.customer}</TableCell>
      <TableCell>{invoice.date}</TableCell>
      <TableCell className="text-right">{invoice.items.length}</TableCell>
      <TableCell className="text-right tabular-nums">
        {money(invoiceTotals(invoice.items).total)}
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-2">
          <InvoiceView invoice={invoice} />
          <DownloadButton invoice={invoice} />
          <Button
            type="button"
            variant="outline"
            aria-label={`Edit invoice ${invoice.number}`}
            disabled={!canEdit}
            onClick={onEdit}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            aria-label={`Delete invoice ${invoice.number}`}
            onClick={confirmDelete}
          >
            Delete
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
