import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { money } from '@/lib/format'
import { invoiceText } from '@/lib/item'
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
      <TableCell className="font-medium">{invoice.number}</TableCell>
      <TableCell>{invoice.customer}</TableCell>
      <TableCell>{invoiceText(invoice, 'date')}</TableCell>
      <TableCell className="text-right">{invoice.items.length}</TableCell>
      <TableCell className="text-right tabular-nums">
        {money(invoiceTotals(invoice.items).total)}
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-1">
          <InvoiceView invoice={invoice} />
          <DownloadButton invoice={invoice} iconOnly />
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            title="Edit"
            aria-label={`Edit invoice ${invoice.number}`}
            disabled={!canEdit}
            onClick={onEdit}
          >
            <Pencil />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            className="text-destructive hover:text-destructive"
            title="Delete"
            aria-label={`Delete invoice ${invoice.number}`}
            onClick={confirmDelete}
          >
            <Trash2 />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
