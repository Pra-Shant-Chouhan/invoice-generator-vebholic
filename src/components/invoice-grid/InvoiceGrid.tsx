import { FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
    <Card>
      <CardHeader>
        <CardTitle>
          Invoices{invoices.length > 0 && ` (${invoices.length})`}
        </CardTitle>
      </CardHeader>
      {/* A size container, so edit rows can match the visible width. */}
      <CardContent className="@container">
        {invoices.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
            <FileText className="size-8" aria-hidden="true" />
            <p>No invoices yet. Fill in the form above to add the first one.</p>
          </div>
        ) : (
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
        )}
      </CardContent>
    </Card>
  )
}
