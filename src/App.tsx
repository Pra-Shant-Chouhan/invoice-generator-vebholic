import './App.css'
import { useState } from 'react'
import { InvoiceForm } from '@/components/invoice-form/InvoiceForm'
import { InvoiceGrid } from '@/components/invoice-grid/InvoiceGrid'
import type { Invoice } from '@/lib/types'

function App() {
  const [invoices, setInvoices] = useState<Invoice[]>([])

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 p-4 sm:p-6">
      <h1 className="text-xl font-semibold">Invoices</h1>
      <InvoiceForm
        onAdd={(invoice) => setInvoices((current) => [...current, invoice])}
      />
      <InvoiceGrid invoices={invoices} />
    </main>
  )
}

export default App
