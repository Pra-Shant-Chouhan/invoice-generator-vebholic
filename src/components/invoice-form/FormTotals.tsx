import { useWatch, type Control } from 'react-hook-form'
import { TotalsList } from '@/components/TotalsList'
import type { Invoice } from '@/lib/types'

export function FormTotals({ control }: { control: Control<Invoice> }) {
  return <TotalsList items={useWatch({ control, name: 'items' })} />
}
