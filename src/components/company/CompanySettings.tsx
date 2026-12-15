import { useRef } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Building2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { companySchema } from '@/lib/schema'
import { loadCompany, saveCompany } from '@/lib/storage'
import type { Company } from '@/lib/types'
import { ImageField } from './ImageField'

const TEXT_FIELDS = [
  { name: 'name', label: 'Company name' },
  { name: 'gstin', label: 'GSTIN' },
  { name: 'phone', label: 'Phone' },
  { name: 'email', label: 'Email' },
] as const

/** Mounts each time the dialog opens, so it starts from the saved details. */
function CompanyForm({ onSaved }: { onSaved: () => void }) {
  const { control, formState, handleSubmit, register, setError } =
    useForm<Company>({
      resolver: zodResolver(companySchema),
      defaultValues: loadCompany(),
    })
  const { errors } = formState

  const submit = handleSubmit((company) => {
    if (saveCompany(company)) onSaved()
    else {
      setError('root', {
        message: 'Could not save. Browser storage is full or blocked.',
      })
    }
  })

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {TEXT_FIELDS.map(({ name, label }) => (
          <Field key={name} data-invalid={!!errors[name]}>
            <FieldLabel htmlFor={`company-${name}`}>{label}</FieldLabel>
            <Input
              id={`company-${name}`}
              aria-invalid={!!errors[name]}
              {...register(name)}
            />
            <FieldError errors={[errors[name]]} />
          </Field>
        ))}
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="company-address">Address</FieldLabel>
          <Textarea id="company-address" rows={3} {...register('address')} />
        </Field>
        <ImageField
          control={control}
          setError={setError}
          name="logo"
          label="Logo"
        />
        <ImageField
          control={control}
          setError={setError}
          name="signature"
          label="Signature"
        />
      </div>
      <FieldError errors={[errors.root]} />
      <DialogFooter showCloseButton>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  )
}

/** Header button plus its dialog. The dialog tracks its own open state. */
export function CompanySettings() {
  const dialog = useRef<{ close: () => void; unmount: () => void }>(null)

  return (
    <Dialog actionsRef={dialog}>
      <DialogTrigger render={<Button type="button" variant="outline" />}>
        <Building2 /> Company settings
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-1 overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Company settings</DialogTitle>
          <DialogDescription>
            Shown on every invoice and PDF. All fields are optional.
          </DialogDescription>
        </DialogHeader>
        <CompanyForm onSaved={() => dialog.current?.close()} />
      </DialogContent>
    </Dialog>
  )
}
