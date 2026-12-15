import { useRef, type RefObject } from 'react'
import { Eye } from 'lucide-react'
import { TotalsList } from '@/components/TotalsList'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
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
import { companyLines } from '@/lib/company'
import { invoiceText, ITEM_FIELDS, itemText } from '@/lib/item'
import { loadCompany } from '@/lib/storage'
import type { Invoice } from '@/lib/types'
import { DownloadButton } from './DownloadButton'

/** Rendered only while the dialog is open, so company details are current. */
function InvoiceDocument({
  invoice,
  topRef,
}: {
  invoice: Invoice
  topRef: RefObject<HTMLDivElement | null>
}) {
  const company = loadCompany()

  return (
    <>
      <div
        ref={topRef}
        tabIndex={-1}
        className="flex flex-wrap justify-between gap-4 pr-8 outline-none"
      >
        <div className="min-w-0 break-words">
          {company.logo && (
            <img
              src={company.logo}
              alt="Company logo"
              className="mb-2 max-h-20 max-w-48 object-contain"
            />
          )}
          {company.name && (
            <p className="text-base font-semibold">{company.name}</p>
          )}
          {companyLines(company).map((line, index) => (
            <p key={index} className="text-muted-foreground">
              {line}
            </p>
          ))}
        </div>
        <div className="ml-auto min-w-0 text-right break-words">
          <DialogTitle className="text-xl font-semibold">Invoice</DialogTitle>
          <p className="font-medium">{invoiceText(invoice, 'number')}</p>
          <p>{invoiceText(invoice, 'date')}</p>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-muted-foreground">Bill to</p>
        <p className="text-sm font-medium break-words">
          {invoiceText(invoice, 'customer')}
        </p>
      </div>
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
      {company.signature && (
        <div className="ml-auto flex flex-col items-end gap-1 pt-4">
          <img
            src={company.signature}
            alt="Signature"
            className="max-h-20 max-w-48 object-contain"
          />
          <p className="text-muted-foreground">Authorised signatory</p>
        </div>
      )}
    </>
  )
}

/** View button plus its dialog. The dialog tracks its own open state. */
export function InvoiceView({ invoice }: { invoice: Invoice }) {
  // Focusing the first button would open long invoices scrolled to the bottom.
  const top = useRef<HTMLDivElement>(null)

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            title="View"
            aria-label={`View invoice ${invoice.number}`}
          />
        }
      >
        <Eye />
      </DialogTrigger>
      <DialogContent
        initialFocus={top}
        className="max-h-[calc(100dvh-2rem)] grid-cols-1 overflow-y-auto sm:max-w-3xl"
      >
        <InvoiceDocument invoice={invoice} topRef={top} />
        <DialogFooter showCloseButton>
          <DownloadButton invoice={invoice} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
