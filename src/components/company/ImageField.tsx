import { useRef } from 'react'
import { ImageUp, Trash2 } from 'lucide-react'
import { useController, type Control, type UseFormSetError } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { IMAGE_ACCEPT, readImage } from '@/lib/image'
import type { Company } from '@/lib/types'

interface ImageFieldProps {
  control: Control<Company>
  setError: UseFormSetError<Company>
  name: 'logo' | 'signature'
  label: string
}

export function ImageField({ control, setError, name, label }: ImageFieldProps) {
  const { field, fieldState } = useController({ control, name })
  const fileInput = useRef<HTMLInputElement>(null)

  async function choose(file: File) {
    try {
      field.onChange(await readImage(file))
    } catch {
      setError(name, { message: 'Choose a PNG, JPG or WebP image' })
    }
  }

  return (
    <Field data-invalid={fieldState.invalid}>
      <p className="font-medium">{label}</p>
      <div className="flex h-24 items-center justify-center rounded-md border border-dashed bg-white p-2 text-muted-foreground">
        {field.value ? (
          <img
            src={field.value}
            alt={`${label} preview`}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          'No image'
        )}
      </div>
      <input
        ref={fileInput}
        type="file"
        accept={IMAGE_ACCEPT}
        className="hidden"
        aria-label={`${label} file`}
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void choose(file)
          event.target.value = '' // lets the same file be chosen again
        }}
      />
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          aria-label={`${field.value ? 'Replace' : 'Upload'} ${label.toLowerCase()}`}
          onClick={() => fileInput.current?.click()}
        >
          <ImageUp /> {field.value ? 'Replace' : 'Upload'}
        </Button>
        {field.value && (
          <Button
            type="button"
            variant="ghost"
            aria-label={`Remove ${label.toLowerCase()}`}
            onClick={() => field.onChange('')}
          >
            <Trash2 /> Remove
          </Button>
        )}
      </div>
      <FieldError errors={[fieldState.error]} />
    </Field>
  )
}
