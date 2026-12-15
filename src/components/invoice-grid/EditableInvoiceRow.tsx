import { DateInput } from '@/components/DateInput'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { TableCell, TableRow } from '@/components/ui/table'
import { money } from '@/lib/format'
import { INVOICE_FIELDS } from '@/lib/item'
import { invoiceTotals } from '@/lib/recalc'
import { uniqueInvoiceSchema } from '@/lib/schema'
import type { Invoice } from '@/lib/types'
import { EditableItemRow } from './EditableItemRow'

interface EditableInvoiceRowProps {
  draft: Invoice
  /** The other invoices, whose numbers can't be reused. */
  others: readonly Invoice[]
  onChange: (draft: Invoice) => void
  onSave: (invoice: Invoice) => void
  onCancel: () => void
}

export function EditableInvoiceRow({
  draft,
  others,
  onChange,
  onSave,
  onCancel,
}: EditableInvoiceRowProps) {
  const result = uniqueInvoiceSchema(others).safeParse(draft)

  function errorAt(path: string): string | undefined {
    return result.error?.issues.find((issue) => issue.path.join('.') === path)
      ?.message
  }

  return (
    <>
      <TableRow className="border-b-0">
        {INVOICE_FIELDS.map(({ name, label }) => (
          <TableCell key={name} className="align-top whitespace-normal">
            {name === 'date' ? (
              <DateInput
                className="min-w-36"
                aria-label={label}
                aria-invalid={!!errorAt(name)}
                value={draft.date}
                onChange={(date) => onChange({ ...draft, date })}
              />
            ) : (
              <Input
                className="min-w-28"
                aria-label={label}
                aria-invalid={!!errorAt(name)}
                autoFocus={name === 'number'}
                value={draft[name]}
                onChange={(event) =>
                  onChange({ ...draft, [name]: event.target.value })
                }
              />
            )}
            <FieldError>{errorAt(name)}</FieldError>
          </TableCell>
        ))}
        <TableCell className="text-right">{draft.items.length}</TableCell>
        <TableCell className="text-right tabular-nums">
          {money(invoiceTotals(draft.items).total)}
        </TableCell>
        <TableCell />
      </TableRow>
      {draft.items.map((item, index) => (
        <EditableItemRow
          key={item.id}
          item={item}
          position={index + 1}
          errorFor={(name) => errorAt(`items.${index}.${name}`)}
          onChange={(next) =>
            onChange({ ...draft, items: draft.items.with(index, next) })
          }
        />
      ))}
      <TableRow>
        <TableCell colSpan={6}>
          {/* Stays in view when the table scrolls sideways. */}
          <div className="sticky left-2 flex w-[calc(100cqw-1rem)] justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!result.success}
              onClick={() => {
                if (result.success) onSave(result.data)
              }}
            >
              Save
            </Button>
          </div>
        </TableCell>
      </TableRow>
    </>
  )
}
