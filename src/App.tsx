import './App.css'
import { useState } from 'react'
import { ReceiptText } from 'lucide-react'
import { CompanySettings } from '@/components/company/CompanySettings'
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
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="rounded-lg bg-primary p-2 text-primary-foreground">
            <ReceiptText className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold">Invoice Generator</h1>
            <p className="hidden text-xs text-muted-foreground sm:block">
              Create, edit and download invoices
            </p>
          </div>
          <CompanySettings />
        </div>
      </header>
      <main className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-6">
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
    </>
  )
}

export default App
