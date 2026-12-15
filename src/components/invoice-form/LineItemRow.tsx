import { Trash2 } from 'lucide-react'
import {
  useController,
  useFormContext,
  useFormState,
  type Control,
} from 'react-hook-form'
import { NumberInput } from '@/components/NumberInput'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { ITEM_FIELDS } from '@/lib/item'
import { recalcItem } from '@/lib/recalc'
import type { Invoice, ItemField } from '@/lib/types'

interface LineItemFieldProps {
  control: Control<Invoice>
  index: number
  name: ItemField
  label: string
  onEdit: (name: ItemField, value: number) => void
}

function LineItemField({
  control,
  index,
  name,
  label,
  onEdit,
}: LineItemFieldProps) {
  const { field, fieldState } = useController({
    control,
    name: `items.${index}.${name}`,
  })

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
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
    <div className="flex items-start gap-2 rounded-md border p-3">
      <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {ITEM_FIELDS.map(({ name, label }) => (
          <LineItemField
            key={name}
            control={control}
            index={index}
            name={name}
            label={label}
            onEdit={handleEdit}
          />
        ))}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="mt-6"
        aria-label={`Remove item ${index + 1}`}
        disabled={!canRemove}
        onClick={onRemove}
      >
        <Trash2 />
      </Button>
    </div>
  )
}
