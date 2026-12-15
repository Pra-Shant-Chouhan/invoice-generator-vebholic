import { FieldLabel } from '@/components/ui/field'

interface ItemFieldLabelProps {
  htmlFor: string
  label: string
  required?: boolean
}

export function ItemFieldLabel({
  htmlFor,
  label,
  required,
}: ItemFieldLabelProps) {
  return (
    <FieldLabel htmlFor={htmlFor} className="gap-0.5">
      {label}
      {required && (
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      )}
    </FieldLabel>
  )
}
