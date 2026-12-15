import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { downloadInvoicePdf } from '@/lib/pdf'
import type { Invoice } from '@/lib/types'

interface DownloadButtonProps {
  invoice: Invoice
  iconOnly?: boolean
}

export function DownloadButton({ invoice, iconOnly }: DownloadButtonProps) {
  async function download() {
    try {
      await downloadInvoicePdf(invoice)
    } catch (error) {
      console.error(error)
      window.alert('Could not create the PDF. Please try again.')
    }
  }

  return (
    <Button
      type="button"
      variant={iconOnly ? 'ghost' : 'default'}
      size={iconOnly ? 'icon-lg' : 'default'}
      title="Download PDF"
      aria-label={`Download invoice ${invoice.number}`}
      onClick={() => void download()}
    >
      <Download />
      {!iconOnly && 'Download PDF'}
    </Button>
  )
}
