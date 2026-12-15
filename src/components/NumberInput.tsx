import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { inputText } from '@/lib/format'

type NumberInputProps = Omit<
  ComponentProps<typeof Input>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'ref'
> & {
  value: number
  onChange: (value: number) => void
  inputRef?: (element: HTMLInputElement | null) => void
}

/**
 * Shows `value` rounded while the caller keeps the raw number.
 *
 * The DOM input is uncontrolled so that text being typed ("1.", "") is never
 * overwritten. The ref callback runs after every render and updates the text
 * only when the input isn't focused. An empty input counts as 0.
 */
export function NumberInput({
  value,
  onChange,
  onBlur,
  onFocus,
  inputRef,
  ...props
}: NumberInputProps) {
  return (
    <Input
      {...props}
      type="number"
      step="any"
      inputMode="decimal"
      defaultValue={inputText(value)}
      ref={(element: HTMLInputElement | null) => {
        inputRef?.(element)
        if (element && element !== document.activeElement) {
          element.value = inputText(value)
        }
      }}
      onChange={(event) => onChange(Number(event.target.value))}
      onFocus={(event) => {
        event.target.select() // typing replaces the current value
        onFocus?.(event)
      }}
      onBlur={(event) => {
        event.target.value = inputText(value)
        onBlur?.(event)
      }}
    />
  )
}
