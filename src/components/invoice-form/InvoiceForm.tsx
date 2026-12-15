import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { Controller, FormProvider, useFieldArray, useForm } from 'react-hook-form'
import { DateInput } from '@/components/DateInput'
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
import { INVOICE_FIELDS, newItem } from '@/lib/item'
import { uniqueInvoiceSchema } from '@/lib/schema'
import type { Invoice } from '@/lib/types'
import { FormTotals } from './FormTotals'
import { LineItemRow } from './LineItemRow'

function newInvoice(): Invoice {
  return {
    id: crypto.randomUUID(),
    number: '',
    customer: '',
    date: new Date().toLocaleDateString('en-CA'), // local yyyy-mm-dd
    items: [newItem()],
  }
}

interface InvoiceFormProps {
  /** Existing invoices, whose numbers can't be reused. */
  invoices: readonly Invoice[]
  onAdd: (invoice: Invoice) => void
}

export function InvoiceForm({ invoices, onAdd }: InvoiceFormProps) {
  const form = useForm<Invoice>({
    resolver: zodResolver(uniqueInvoiceSchema(invoices)),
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
              {INVOICE_FIELDS.map(({ name, label }) => (
                <Field key={name} data-invalid={!!formState.errors[name]}>
                  <FieldLabel htmlFor={name}>{label}</FieldLabel>
                  {name === 'date' ? (
                    <Controller
                      control={control}
                      name={name}
                      render={({ field }) => (
                        <DateInput
                          id={name}
                          name={name}
                          inputRef={field.ref}
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          aria-invalid={!!formState.errors[name]}
                        />
                      )}
                    />
                  ) : (
                    <Input
                      id={name}
                      aria-invalid={!!formState.errors[name]}
                      {...register(name)}
                    />
                  )}
                  <FieldError errors={[formState.errors[name]]} />
                </Field>
              ))}
            </div>

            <h2 className="text-sm font-medium">Items</h2>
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
