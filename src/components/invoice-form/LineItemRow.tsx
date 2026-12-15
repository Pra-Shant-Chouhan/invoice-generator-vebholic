import { Trash2 } from 'lucide-react'
import {
  useController,
  useFormContext,
  useFormState,
  type Control,
} from 'react-hook-form'
import { ItemFieldLabel } from '@/components/ItemFieldLabel'
import { NumberInput } from '@/components/NumberInput'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { ITEM_FIELDS } from '@/lib/item'
import { recalcItem } from '@/lib/recalc'
import type { Invoice, ItemField } from '@/lib/types'

interface LineItemFieldProps {
  control: Control<Invoice>
  index: number
  name: ItemField
  label: string
  required?: boolean
  onEdit: (name: ItemField, value: number) => void
}

function LineItemField({
  control,
  index,
  name,
  label,
  required,
  onEdit,
}: LineItemFieldProps) {
  const { field, fieldState } = useController({
    control,
    name: `items.${index}.${name}`,
  })

  return (
    <Field data-invalid={fieldState.invalid}>
      <ItemFieldLabel htmlFor={field.name} label={label} required={required} />
      <NumberInput
        id={field.name}
        name={field.name}
        inputRef={field.ref}
        value={field.value}
        onChange={(value) => {
          field.onChange(value)
          onEdit(name, value)
        }}
        onBlur={field.onBlur}
        aria-required={required}
        aria-invalid={fieldState.invalid}
      />
      <FieldError errors={[fieldState.error]} />
    </Field>
  )
}

interface LineItemRowProps {
  index: number
  canRemove: boolean
  onRemove: () => void
}

export function LineItemRow({ index, canRemove, onRemove }: LineItemRowProps) {
  const { control, getValues, setValue, trigger } = useFormContext<Invoice>()
  const { isSubmitted } = useFormState({ control })

  function handleEdit(changed: ItemField, value: number) {
    const item = { ...getValues(`items.${index}`), [changed]: value }
    const next = recalcItem(item, changed)

    for (const { name } of ITEM_FIELDS) {
      if (next[name] !== item[name]) {
        setValue(`items.${index}.${name}`, next[name], { shouldDirty: true })
      }
    }
    // Derived fields may now be valid or invalid too, so recheck the whole item.
    if (isSubmitted) void trigger(`items.${index}`)
  }

  return (
    <div className="flex flex-col gap-2 rounded-md border bg-muted/40 p-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-muted-foreground">Item {index + 1}</h3>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title="Remove item"
          aria-label={`Remove item ${index + 1}`}
          disabled={!canRemove}
          onClick={onRemove}
        >
          <Trash2 />
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {ITEM_FIELDS.map(({ name, label, required }) => (
          <LineItemField
            key={name}
            control={control}
            index={index}
            name={name}
            label={label}
            required={required}
            onEdit={handleEdit}
          />
        ))}
      </div>
    </div>
  )
}
