import { useState } from 'react'
import { Banknote } from 'lucide-react'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useLoad } from '@/hooks/useLoad'
import { api } from '@/utils/api'
import { isCollectable } from '@/utils/orders'
import { formatPrice } from '@/utils/pricing'
import { paymentSchema, type ApiPayment } from '@/utils/schemas'
import { cn } from '@/utils/theme'
import { focusRing, secondaryButton, successText } from '@/utils/ui'

interface CashPaymentProps {
  orderId: string
  status: string
  /** What the order already says about the payment; `CONFIRMED` needs no further request. */
  paymentStatus?: string
  /** Pass when the caller already has the full payment (the order page). */
  payment?: ApiPayment | null
  onConfirmed: () => unknown
}

/**
 * The customer's half of a cash payment: the customer and the restaurant each
 * confirm once the food is ready or later.
 */
export default function CashPayment(props: CashPaymentProps) {
  if (!isCollectable(props.status)) return null
  if (props.paymentStatus === 'CONFIRMED') return <Paid />
  return <Pending {...props} />
}

const Paid = () => <p className={cn('text-sm font-semibold', successText)}>Paid in cash</p>

function Pending({ orderId, status, payment: given, onConfirmed }: CashPaymentProps) {
  const loaded = useLoad(given === undefined ? `payment:${orderId}:${status}` : null, () =>
    api.get(`/payments/order/${orderId}`, { schema: paymentSchema.nullable() })
  )
  const [asking, setAsking] = useState(false)
  // Remembered so the answer shows before the next reload brings it back.
  const [sent, setSent] = useState(false)

  if (given === undefined && loaded.status === 'error') {
    return (
      <p className="text-sm text-[var(--theme-text-muted)]">
        Payment details didn’t load.{' '}
        <button type="button" onClick={loaded.retry} className={cn('min-h-10 font-semibold underline', focusRing)}>
          Try again
        </button>
      </p>
    )
  }
  const payment = given !== undefined ? given : loaded.status === 'ready' ? loaded.data : null
  if (!payment || payment.method !== 'CASH') return null
  if (payment.status === 'CONFIRMED') return <Paid />

  if (sent || payment.confirmations.some(c => c.confirmedByRole === 'CUSTOMER')) {
    return <p role="status" className="text-sm text-[var(--theme-text-muted)]">Waiting for the restaurant to confirm the cash</p>
  }

  return (
    <>
      <button type="button" onClick={() => setAsking(true)} className={secondaryButton}>
        <Banknote className="h-4 w-4" aria-hidden="true" />
        I’ve paid the cash
      </button>
      <ConfirmDialog
        isOpen={asking}
        onClose={() => setAsking(false)}
        title={`Did you pay ${formatPrice(payment.amount)} in cash?`}
        cancelLabel="Not yet"
        confirmLabel="Yes, I paid"
        onConfirm={async () => {
          await api.post(`/payments/${payment.id}/confirm-fingerprint`, {})
          setSent(true)
          void onConfirmed()
          if (given === undefined) void loaded.refresh()
        }}
      >
        Only confirm after you have handed over the money.
      </ConfirmDialog>
    </>
  )
}
