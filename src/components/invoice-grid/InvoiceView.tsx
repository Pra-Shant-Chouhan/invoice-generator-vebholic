import { TotalsList } from '@/components/TotalsList'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { INVOICE_FIELDS, ITEM_FIELDS, itemText } from '@/lib/item'
import type { Invoice } from '@/lib/types'
import { DownloadButton } from './DownloadButton'

/** View button plus its dialog. The dialog tracks its own open state. */
export function InvoiceView({ invoice }: { invoice: Invoice }) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            aria-label={`View invoice ${invoice.number}`}
          />
        }
      >
        View
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-1 overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Invoice</DialogTitle>
        </DialogHeader>
        <dl className="grid gap-3 sm:grid-cols-3">
          {INVOICE_FIELDS.map(({ name, label }) => (
            <div key={name} className="min-w-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium break-words">{invoice[name]}</dd>
            </div>
          ))}
        </dl>
        <Table>
          <TableHeader>
            <TableRow>
              {ITEM_FIELDS.map(({ name, label }) => (
                <TableHead key={name} className="text-right">
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoice.items.map((item) => (
              <TableRow key={item.id}>
                {ITEM_FIELDS.map(({ name }) => (
                  <TableCell key={name} className="text-right tabular-nums">
                    {itemText(item, name)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TotalsList items={invoice.items} />
        <DialogFooter showCloseButton>
          <DownloadButton invoice={invoice} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
