import { useRef, type ComponentProps } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatDate, parseDate } from '@/lib/format'

type DateInputProps = Omit<
  ComponentProps<typeof Input>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'ref'
> & {
  /** yyyy-mm-dd, or the typed text if it isn't a date */
  value: string
  onChange: (value: string) => void
  inputRef?: (element: HTMLInputElement | null) => void
}

/**
 * Shows dates as 31-Jan-2026, which a native date input can't do. The button
 * opens the browser's own picker through a hidden date input.
 *
 * Like NumberInput, the text is uncontrolled so typing is never overwritten.
 */
export function DateInput({
  value,
  onChange,
  onBlur,
  inputRef,
  className,
  ...props
}: DateInputProps) {
  const picker = useRef<HTMLInputElement>(null)

  return (
    <div className={`relative ${className ?? ''}`}>
      <Input
        {...props}
        type="text"
        autoComplete="off"
        placeholder="dd-mmm-yyyy"
        className="pr-9"
        defaultValue={formatDate(value)}
        ref={(element: HTMLInputElement | null) => {
          inputRef?.(element)
          if (element && element !== document.activeElement) {
            element.value = formatDate(value)
          }
        }}
        onChange={(event) =>
          onChange(parseDate(event.target.value) ?? event.target.value)
        }
        onBlur={(event) => {
          event.target.value = formatDate(value)
          onBlur?.(event)
        }}
      />
      <input
        ref={picker}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        value={parseDate(value) ?? ''}
        onChange={(event) => onChange(event.target.value)}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="absolute top-1/2 right-0.5 -translate-y-1/2"
        title="Choose date"
        aria-label="Choose date"
        onClick={() => picker.current?.showPicker()}
      >
        <CalendarDays />
      </Button>
    </div>
  )
}
