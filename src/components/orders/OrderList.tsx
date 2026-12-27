import Link from 'next/link'
import { ReceiptText } from 'lucide-react'
import CancelOrderButton from './CancelOrderButton'
import CashPayment from './CashPayment'
import StatusBadge from './StatusBadge'
import StaleNotice from './StaleNotice'
import { formatDateTime } from '@/utils/date'
import { EmptyState, ErrorState, InlineError, Spinner } from '@/components/ui/Status'
import { useLiveRefresh } from '@/hooks/useLiveRefresh'
import { usePaged } from '@/hooks/usePaged'
import { api } from '@/utils/api'
import { isLive, orderNumber } from '@/utils/orders'
import { formatPrice } from '@/utils/pricing'
import { listedPayment, orderSchema, paginated } from '@/utils/schemas'
import { cn } from '@/utils/theme'
import { card, linkText, primaryButton, secondaryButton } from '@/utils/ui'

const PAGE_SIZE = 20

export default function OrderList() {
  const orders = usePaged('orders', page =>
    api.get('/users/me/orders', { params: { page, limit: PAGE_SIZE }, schema: paginated(orderSchema) })
  )
  useLiveRefresh(orders.status === 'ready' && orders.items.some(isLive), () => {
    if (orders.status === 'ready') void orders.refresh()
  })

  if (orders.status === 'loading') return <Spinner label="Loading your orders…" />
  if (orders.status === 'error') return <ErrorState message={orders.message} onRetry={orders.retry} />
  if (orders.items.length === 0) {
    return (
      <EmptyState icon={ReceiptText} title="No orders yet" action={<Link href="/restaurants" className={primaryButton}>Order something</Link>} />
    )
  }

  return (
    <div className="space-y-3">
      {orders.stale && <StaleNotice />}
      <ul className="space-y-3">
        {orders.items.map(order => (
          <li key={order.id} className={cn(card, 'space-y-2 p-4')}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="break-words font-semibold">{order.restaurant?.name ?? 'Order'}</p>
                <p className="text-xs text-[var(--theme-text-muted)]">
                  <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time> · {orderNumber(order.id)}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <p className="break-words text-sm text-[var(--theme-text-muted)]">
              {order.items.map(item => `${item.quantity}× ${item.menuItem?.name ?? 'Item'}`).join(', ')}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold tabular-nums">{formatPrice(order.total)}</p>
              <Link href={`/orders/${order.id}`} className={cn(linkText, 'inline-flex min-h-10 items-center text-sm')}>
                Order details<span className="sr-only"> for {orderNumber(order.id)}</span>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-2 empty:hidden">
              {order.status === 'PENDING' && <CancelOrderButton order={order} onCancelled={orders.refresh} />}
              <CashPayment orderId={order.id} status={order.status} paymentStatus={order.payment?.status} payment={listedPayment(order.payment)} onConfirmed={orders.refresh} />
            </div>
          </li>
        ))}
      </ul>
      {orders.moreError && <InlineError>{orders.moreError}</InlineError>}
      {orders.hasMore && (
        <button type="button" onClick={() => void orders.loadMore()} disabled={orders.loadingMore} className={cn(secondaryButton, 'w-full')}>
          {orders.loadingMore ? 'Loading…' : 'Load more orders'}
        </button>
      )}
    </div>
  )
}
