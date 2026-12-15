import './App.css'
import { useState } from 'react'
import { InvoiceForm } from '@/components/invoice-form/InvoiceForm'
import { InvoiceGrid } from '@/components/invoice-grid/InvoiceGrid'
import type { Invoice } from '@/lib/types'

function App() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [editing, setEditing] = useState<Invoice | null>(null)

  function saveInvoice(saved: Invoice) {
    setInvoices((current) =>
      current.map((invoice) => (invoice.id === saved.id ? saved : invoice)),
    )
    setEditing(null)
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 p-4 sm:p-6">
      <h1 className="text-xl font-semibold">Invoices</h1>
      <InvoiceForm
        onAdd={(invoice) => setInvoices((current) => [...current, invoice])}
      />
      <InvoiceGrid
        invoices={invoices}
        editing={editing}
        onEditingChange={setEditing}
        onSave={saveInvoice}
        onDelete={(id) =>
          setInvoices((current) =>
            current.filter((invoice) => invoice.id !== id),
          )
        }
      />
    </main>
  )
}

export default App
