import { ItemFieldLabel } from '@/components/ItemFieldLabel'
import { NumberInput } from '@/components/NumberInput'
import { Field, FieldError } from '@/components/ui/field'
import { TableCell, TableRow } from '@/components/ui/table'
import { ITEM_FIELDS } from '@/lib/item'
import { recalcItem } from '@/lib/recalc'
import type { ItemField, LineItem } from '@/lib/types'

interface EditableItemRowProps {
  item: LineItem
  /** 1 for the first item. */
  position: number
  errorFor: (name: ItemField) => string | undefined
  onChange: (item: LineItem) => void
}

export function EditableItemRow({
  item,
  position,
  errorFor,
  onChange,
}: EditableItemRowProps) {
  return (
    <TableRow className="border-b-0">
      <TableCell colSpan={6} className="whitespace-normal">
        {/* Stays in view when the table scrolls sideways. */}
        <div className="sticky left-2 grid w-[calc(100cqw-1rem)] grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          <p className="col-span-full font-medium text-muted-foreground">
            Item {position}
          </p>
          {ITEM_FIELDS.map(({ name, label, required }) => {
            const id = `edit-${item.id}-${name}`
            const error = errorFor(name)
            return (
              <Field key={name} data-invalid={!!error}>
                <ItemFieldLabel htmlFor={id} label={label} required={required} />
                <NumberInput
                  id={id}
                  value={item[name]}
                  onChange={(value) =>
                    onChange(recalcItem({ ...item, [name]: value }, name))
                  }
                  aria-required={required}
                  aria-invalid={!!error}
                />
                <FieldError>{error}</FieldError>
              </Field>
            )
          })}
        </div>
      </TableCell>
    </TableRow>
  )
}
