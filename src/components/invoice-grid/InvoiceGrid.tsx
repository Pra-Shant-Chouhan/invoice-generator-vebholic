import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Invoice } from '@/lib/types'
import { EditableInvoiceRow } from './EditableInvoiceRow'
import { InvoiceRow } from './InvoiceRow'

interface InvoiceGridProps {
  invoices: Invoice[]
  /** Draft copy of the invoice being edited, if any. */
  editing: Invoice | null
  onEditingChange: (draft: Invoice | null) => void
  onSave: (invoice: Invoice) => void
  onDelete: (id: string) => void
}

export function InvoiceGrid({
  invoices,
  editing,
  onEditingChange,
  onSave,
  onDelete,
}: InvoiceGridProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Number</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Items</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) =>
          editing?.id === invoice.id ? (
            <EditableInvoiceRow
              key={invoice.id}
              draft={editing}
              others={invoices.filter(({ id }) => id !== invoice.id)}
              onChange={onEditingChange}
              onSave={onSave}
              onCancel={() => onEditingChange(null)}
            />
          ) : (
            <InvoiceRow
              key={invoice.id}
              invoice={invoice}
              // Starting a second edit would silently discard the first.
              canEdit={editing === null}
              onEdit={() => onEditingChange(structuredClone(invoice))}
              onDelete={() => onDelete(invoice.id)}
            />
          ),
        )}
      </TableBody>
    </Table>
  )
}
