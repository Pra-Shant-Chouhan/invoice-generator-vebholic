import type { jsPDF } from 'jspdf'
import { amount, moneyCode } from './format'
import { INVOICE_FIELDS, ITEM_FIELDS, itemText } from './item'
import { invoiceTotals } from './recalc'
import type { Invoice } from './types'

const MARGIN = 14 // mm

/** "INV/1 a" -> "invoice-INV-1-a.pdf" */
export function invoiceFileName(number: string): string {
  const safe = number
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
  return safe ? `invoice-${safe}.pdf` : 'invoice.pdf'
}

/** The PDF libraries are large, so they load only when first needed. */
export async function buildInvoicePdf(invoice: Invoice): Promise<jsPDF> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])
  const doc = new jsPDF()
  const totals = invoiceTotals(invoice.items)
  let y = 20

  doc.setFontSize(18).text('Invoice', MARGIN, y)

  // Tables wrap long text and break across pages on their own.
  autoTable(doc, {
    startY: y + 4,
    margin: MARGIN,
    theme: 'plain',
    styles: { cellPadding: { vertical: 1, horizontal: 0 } },
    columnStyles: { 0: { cellWidth: 35, fontStyle: 'bold' } },
    body: INVOICE_FIELDS.map(({ name, label }) => [label, invoice[name]]),
    didDrawPage: ({ cursor }) => {
      y = cursor?.y ?? y
    },
  })

  autoTable(doc, {
    startY: y + 6,
    margin: MARGIN,
    theme: 'striped',
    styles: { halign: 'right' },
    headStyles: { fillColor: 40 },
    head: [ITEM_FIELDS.map(({ label }) => label)],
    body: invoice.items.map((item) =>
      ITEM_FIELDS.map(({ name }) => itemText(item, name, amount)),
    ),
    didDrawPage: ({ cursor }) => {
      y = cursor?.y ?? y
    },
  })

  autoTable(doc, {
    startY: y + 6,
    margin: { left: 120, right: MARGIN },
    theme: 'plain',
    pageBreak: 'avoid',
    styles: { cellPadding: 1 },
    columnStyles: { 1: { halign: 'right' } },
    footStyles: { fontSize: 12 },
    body: [
      ['Subtotal', moneyCode(totals.subtotal)],
      ['Discount', moneyCode(-totals.discount)],
      ['Tax', moneyCode(totals.tax)],
    ],
    foot: [
      ['Total', { content: moneyCode(totals.total), styles: { halign: 'right' } }],
    ],
  })

  return doc
}

export async function downloadInvoicePdf(invoice: Invoice): Promise<void> {
  const doc = await buildInvoicePdf(invoice)
  doc.save(invoiceFileName(invoice.number))
}
