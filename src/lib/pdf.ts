import type { jsPDF } from 'jspdf'
import { companyLines, EMPTY_COMPANY } from './company'
import { amount, moneyCode } from './format'
import { invoiceText, ITEM_FIELDS, itemText } from './item'
import { invoiceTotals } from './recalc'
import { loadCompany } from './storage'
import type { Company, Invoice } from './types'

const MARGIN = 14 // mm

/** "INV/1 a" -> "invoice-INV-1-a.pdf" */
export function invoiceFileName(number: string): string {
  const safe = number
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
  return safe ? `invoice-${safe}.pdf` : 'invoice.pdf'
}

/** Size in mm that fits the image in a box and keeps its proportions. */
function fitImage(doc: jsPDF, image: string, maxWidth: number, maxHeight: number) {
  const { width, height } = doc.getImageProperties(image)
  const scale = Math.min(maxWidth / width, maxHeight / height)
  return { width: width * scale, height: height * scale }
}

interface TextOptions {
  y: number
  size?: number
  bold?: boolean
  right?: boolean
}

/** Writes wrapped text in the left or right half; returns the y below it. */
function writeText(
  doc: jsPDF,
  text: string,
  { y, size = 10, bold = false, right = false }: TextOptions,
): number {
  const pageWidth = doc.internal.pageSize.getWidth()
  doc.setFontSize(size).setFont('helvetica', bold ? 'bold' : 'normal')
  const lines: string[] = doc.splitTextToSize(text, pageWidth / 2 - MARGIN - 4)
  doc.text(lines, right ? pageWidth - MARGIN : MARGIN, y, {
    align: right ? 'right' : 'left',
    baseline: 'top',
  })
  return y + lines.length * size * 0.42 + 1 // pt to mm, plus line spacing
}

/** The PDF libraries are large, so they load only when first needed. */
export async function buildInvoicePdf(
  invoice: Invoice,
  company: Company = EMPTY_COMPANY,
): Promise<jsPDF> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])
  const doc = new jsPDF()
  const totals = invoiceTotals(invoice.items)

  let left = MARGIN
  if (company.logo) {
    const { width, height } = fitImage(doc, company.logo, 50, 22)
    doc.addImage(company.logo, 'PNG', MARGIN, left, width, height, undefined, 'FAST')
    left += height + 3
  }
  if (company.name) {
    left = writeText(doc, company.name, { y: left, size: 13, bold: true })
  }
  for (const line of companyLines(company)) {
    left = writeText(doc, line, { y: left, size: 9 })
  }

  let right = writeText(doc, 'Invoice', {
    y: MARGIN,
    size: 20,
    bold: true,
    right: true,
  })
  right = writeText(doc, invoiceText(invoice, 'number'), { y: right, right: true })
  right = writeText(doc, invoiceText(invoice, 'date'), { y: right, right: true })

  let y = Math.max(left, right) + 6
  y = writeText(doc, 'Bill to', { y, size: 9 })
  y = writeText(doc, invoiceText(invoice, 'customer'), { y, size: 11, bold: true })

  // Tables wrap long text and break across pages on their own.
  autoTable(doc, {
    startY: y + 4,
    margin: MARGIN,
    theme: 'striped',
    styles: { halign: 'right' },
    headStyles: { fillColor: [21, 93, 252] },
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
    didDrawPage: ({ cursor }) => {
      y = cursor?.y ?? y
    },
  })

  if (company.signature) {
    const { width, height } = fitImage(doc, company.signature, 50, 20)
    const page = doc.internal.pageSize
    y += 10
    if (y + height + 8 > page.getHeight() - MARGIN) {
      doc.addPage()
      y = MARGIN
    }
    const x = page.getWidth() - MARGIN - width
    doc.addImage(company.signature, 'PNG', x, y, width, height, undefined, 'FAST')
    writeText(doc, 'Authorised signatory', { y: y + height + 2, size: 9, right: true })
  }

  return doc
}

export async function downloadInvoicePdf(invoice: Invoice): Promise<void> {
  const doc = await buildInvoicePdf(invoice, loadCompany())
  doc.save(invoiceFileName(invoice.number))
}
