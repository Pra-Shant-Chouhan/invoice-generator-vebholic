import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { FormProvider, useFieldArray, useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { newItem } from '@/lib/item'
import { invoiceSchema } from '@/lib/schema'
import type { Invoice } from '@/lib/types'
import { FormTotals } from './FormTotals'
import { LineItemRow } from './LineItemRow'

const DETAILS = [
  { name: 'number', label: 'Invoice number', type: 'text' },
  { name: 'customer', label: 'Customer', type: 'text' },
  { name: 'date', label: 'Date', type: 'date' },
] as const

function newInvoice(): Invoice {
  return {
    id: crypto.randomUUID(),
    number: '',
    customer: '',
    date: new Date().toLocaleDateString('en-CA'), // local yyyy-mm-dd
    items: [newItem()],
  }
}

export function InvoiceForm({ onAdd }: { onAdd: (invoice: Invoice) => void }) {
  const form = useForm<Invoice>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: newInvoice(),
  })
  const { control, formState, handleSubmit, register, reset } = form
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
    keyName: 'key', // the default, "id", would hide LineItem.id
  })

  const submit = handleSubmit((invoice) => {
    onAdd(invoice)
    reset(newInvoice())
  })

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate>
        <Card>
          <CardHeader>
            <CardTitle>New invoice</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              {DETAILS.map(({ name, label, type }) => (
                <Field key={name} data-invalid={!!formState.errors[name]}>
                  <FieldLabel htmlFor={name}>{label}</FieldLabel>
                  <Input
                    id={name}
                    type={type}
                    aria-invalid={!!formState.errors[name]}
                    {...register(name)}
                  />
                  <FieldError errors={[formState.errors[name]]} />
                </Field>
              ))}
            </div>

            {fields.map((item, index) => (
              <LineItemRow
                key={item.key}
                index={index}
                canRemove={fields.length > 1}
                onRemove={() => remove(index)}
              />
            ))}
            <Button
              type="button"
              variant="outline"
              className="self-start"
              onClick={() => append(newItem())}
            >
              <Plus /> Add item
            </Button>

            <FormTotals control={control} />
          </CardContent>
          <CardFooter className="justify-end">
            <Button type="submit" size="lg">
              Add invoice
            </Button>
          </CardFooter>
        </Card>
      </form>
    </FormProvider>
  )
}
