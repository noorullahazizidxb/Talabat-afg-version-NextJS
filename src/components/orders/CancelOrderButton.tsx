import { useRef, useState } from 'react'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { api } from '@/utils/api'
import { orderNumber } from '@/utils/orders'
import { secondaryButton } from '@/utils/ui'

export default function CancelOrderButton({ order, onCancelled }: { order: { id: string; restaurant?: { name: string } | null }; onCancelled: () => unknown }) {
  const [asking, setAsking] = useState(false)
  const refused = useRef(false)

  return (
    <>
      <button type="button" onClick={() => setAsking(true)} className={secondaryButton}>
        Cancel order
      </button>
      <ConfirmDialog
        isOpen={asking}
        onClose={() => {
          setAsking(false)
          // After a refusal the order has probably moved on. Reloading earlier would
          // remove this button, and the reason with it, before it could be read.
          if (refused.current) void onCancelled()
          refused.current = false
        }}
        title={`Cancel order ${orderNumber(order.id)}${order.restaurant ? ` from ${order.restaurant.name}` : ''}?`}
        cancelLabel="Keep order"
        confirmLabel="Cancel order"
        onConfirm={async () => {
          try {
            await api.patch(`/orders/${order.id}/cancel`, {})
          } catch (error) {
            refused.current = true
            throw error
          }
          void onCancelled()
        }}
      >
        This can’t be undone.
      </ConfirmDialog>
    </>
  )
}
