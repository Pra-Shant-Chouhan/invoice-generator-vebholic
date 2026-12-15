import { Button } from '@/components/ui/button'
import { downloadInvoicePdf } from '@/lib/pdf'
import type { Invoice } from '@/lib/types'

export function DownloadButton({ invoice }: { invoice: Invoice }) {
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
      variant="outline"
      aria-label={`Download invoice ${invoice.number}`}
      onClick={() => void download()}
    >
      Download
    </Button>
  )
}
