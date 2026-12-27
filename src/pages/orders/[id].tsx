import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { ArrowLeft, ReceiptText, UserRound, WifiOff } from 'lucide-react'
import Layout from '@/components/Layout'
import CancelOrderButton from '@/components/orders/CancelOrderButton'
import CashPayment from '@/components/orders/CashPayment'
import StatusBadge from '@/components/orders/StatusBadge'
import StaleNotice from '@/components/orders/StaleNotice'
import { formatDateTime } from '@/utils/date'
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Status'
import { useLiveRefresh } from '@/hooks/useLiveRefresh'
import { useLoad } from '@/hooks/useLoad'
import { useAuthStore } from '@/store/authStore'
import { api, ApiError } from '@/utils/api'
import { signInPath } from '@/utils/navigation'
import { isLive, orderNumber, statusMeta } from '@/utils/orders'
import { formatPrice } from '@/utils/pricing'
import { orderDetailSchema, type ApiOrderDetail } from '@/utils/schemas'
import { cn } from '@/utils/theme'
import { card, focusRing, primaryButton, secondaryButton, successText } from '@/utils/ui'

/** `null` for an order that doesn't exist or isn't yours; the two look the same on purpose. */
async function loadOrder(id: string): Promise<ApiOrderDetail | null> {
  try {
    return await api.get(`/orders/${encodeURIComponent(id)}`, { schema: orderDetailSchema })
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 403)) return null
    throw error
  }
}

const Money = ({ label, value, className }: { label: string; value: string; className?: string }) => (
  <div className={cn('flex justify-between gap-3', className)}>
    <dt>{label}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
)

function OrderDetail({ id }: { id: string }) {
  const order = useLoad(`order:${id}`, () => loadOrder(id))
  useLiveRefresh(order.status === 'ready' && order.data !== null && isLive(order.data), () => void order.refresh())

  if (order.status === 'loading') return <Spinner label="Loading your order…" />
  if (order.status === 'error') return <ErrorState as="h1" message={order.message} onRetry={order.retry} />
  const data = order.data
  if (!data) {
    return (
      <EmptyState as="h1" icon={ReceiptText} title="Order not found" action={<Link href="/account" className={primaryButton}>Your orders</Link>}>
        Check the link, or sign in with the account that placed it.
      </EmptyState>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold tracking-tight">{data.restaurant?.name ?? 'Your order'}</h1>
          <p className="text-sm text-[var(--theme-text-muted)]">
            Order {orderNumber(data.id)} · <time dateTime={data.createdAt}>{formatDateTime(data.createdAt)}</time>
          </p>
        </div>
        <StatusBadge status={data.status} />
      </div>
      {order.stale && <StaleNotice />}

      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        {data.status === 'PENDING' && <CancelOrderButton order={data} onCancelled={order.refresh} />}
        <CashPayment orderId={data.id} status={data.status} payment={data.payment ?? null} onConfirmed={order.refresh} />
      </div>

      {data.statusHistory.length > 0 && (
        <section aria-labelledby="timeline-title" className={cn(card, 'p-4')}>
          <h2 id="timeline-title" className="mb-3 text-lg font-bold">Progress</h2>
          <ol className="space-y-3">
            {data.statusHistory.map((entry, index) => {
              const { label, icon: Icon } = statusMeta(entry.status)
              const current = index === data.statusHistory.length - 1
              return (
                <li key={`${entry.status}-${entry.createdAt}`} aria-current={current ? 'step' : undefined} className="flex items-center gap-3 text-sm">
                  <Icon className={cn('h-4 w-4 shrink-0', current ? 'text-orange-700 dark:text-orange-300' : 'text-[var(--theme-text-muted)]')} aria-hidden="true" />
                  <span className={cn('flex-1', current && 'font-semibold')}>{label}</span>
                  <time dateTime={entry.createdAt} className="text-xs text-[var(--theme-text-muted)]">
                    {formatDateTime(entry.createdAt)}
                  </time>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      <section aria-labelledby="items-title" className={cn(card, 'p-4')}>
        <h2 id="items-title" className="mb-3 text-lg font-bold">Items</h2>
        <ul className="space-y-3 text-sm">
          {data.items.map(item => (
            <li key={item.id} className="flex justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words font-medium">{item.quantity}× {item.menuItem?.name ?? 'Item'}</p>
                {item.addons.length > 0 && (
                  <p className="break-words text-xs text-[var(--theme-text-muted)]">{item.addons.map(a => a.optionName).join(', ')}</p>
                )}
                {item.notes && <p className="break-words text-xs text-[var(--theme-text-muted)]">{item.notes}</p>}
              </div>
              <p className="shrink-0 tabular-nums">{formatPrice(item.totalPrice)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-[var(--theme-border)] pt-3 text-sm">
          <Money label="Subtotal" value={formatPrice(data.subtotal)} />
          <Money label="Delivery" value={data.deliveryFee === 0 ? 'Free' : formatPrice(data.deliveryFee)} />
          {data.discountAmount > 0 && <Money label="Discount" value={`−${formatPrice(data.discountAmount)}`} className={successText} />}
          <Money label="Total (cash)" value={formatPrice(data.total)} className="pt-1 text-base font-semibold" />
        </dl>
      </section>

      {(data.deliveryAddress || data.specialInstructions) && (
        <section aria-labelledby="delivery-title" className={cn(card, 'space-y-1 p-4 text-sm')}>
          <h2 id="delivery-title" className="text-lg font-bold">Delivery</h2>
          {data.deliveryAddress && (
            <p className="break-words">
              <span className="font-medium">{data.deliveryAddress.title}</span> · {data.deliveryAddress.fullAddress}
            </p>
          )}
          {data.specialInstructions && <p className="break-words text-[var(--theme-text-muted)]">Note: {data.specialInstructions}</p>}
        </section>
      )}
    </div>
  )
}

export default function OrderPage() {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : null
  const { status, init } = useAuthStore()

  return (
    <Layout>
      <Head>
        <title>Your order — Talabat</title>
      </Head>
      <div className="mx-auto max-w-2xl">
        <Link href="/account" className={cn('mb-3 inline-flex min-h-10 items-center gap-1.5 rounded text-sm text-[var(--theme-text-muted)]', focusRing)}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Your orders
        </Link>
        {status === 'loading' || !id ? (
          <Spinner label="Checking your session…" />
        ) : status === 'authenticated' ? (
          <OrderDetail key={id} id={id} />
        ) : status === 'offline' ? (
          <EmptyState as="h1" icon={WifiOff} title="We can’t reach your account" action={<button type="button" onClick={() => void init()} className={secondaryButton}>Try again</button>} />
        ) : (
          <EmptyState as="h1" icon={UserRound} title="Sign in to see this order" action={<Link href={signInPath(`/orders/${id}`)} className={primaryButton}>Sign in or sign up</Link>} />
        )}
      </div>
    </Layout>
  )
}
