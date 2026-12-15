import './App.css'
import { useState } from 'react'
import { InvoiceForm } from '@/components/invoice-form/InvoiceForm'
import { InvoiceGrid } from '@/components/invoice-grid/InvoiceGrid'
import { loadInvoices, saveInvoices } from '@/lib/storage'
import type { Invoice } from '@/lib/types'

function App() {
  const [invoices, setInvoices] = useState<Invoice[]>(loadInvoices)
  const [editing, setEditing] = useState<Invoice | null>(null)

  /** Every change goes through here, so state and localStorage stay in step. */
  function updateInvoices(next: Invoice[]) {
    setInvoices(next)
    saveInvoices(next)
  }

  function saveEdit(saved: Invoice) {
    updateInvoices(
      invoices.map((invoice) => (invoice.id === saved.id ? saved : invoice)),
    )
    setEditing(null)
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 p-4 sm:p-6">
      <h1 className="text-xl font-semibold">Invoice Generator</h1>
      <InvoiceForm
        invoices={invoices}
        onAdd={(invoice) => updateInvoices([...invoices, invoice])}
      />
      <InvoiceGrid
        invoices={invoices}
        editing={editing}
        onEditingChange={setEditing}
        onSave={saveEdit}
        onDelete={(id) =>
          updateInvoices(invoices.filter((invoice) => invoice.id !== id))
        }
      />
    </main>
  )
}

export default App
