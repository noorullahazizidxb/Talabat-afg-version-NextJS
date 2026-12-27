import { useCallback, useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { ArrowLeft, ChevronRight, ShoppingBag, UserRound, WifiOff } from 'lucide-react'
import Layout from '@/components/Layout'
import { CartLineRow, CartTotals } from '@/components/cart/CartLines'
import DeliveryStep, { type CheckoutDraft } from '@/components/checkout/DeliveryStep'
import PlacedOrder from '@/components/checkout/PlacedOrder'
import { EmptyState, ErrorState, InlineError, Spinner } from '@/components/ui/Status'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useCartRestaurant } from '@/hooks/useCartRestaurant'
import { useHydrated } from '@/hooks/useHydrated'
import { isApiConfigured } from '@/utils/api'
import { cartSubtotal, formatPrice } from '@/utils/pricing'
import type { ApiOrder } from '@/utils/schemas'
import { signInPath } from '@/utils/navigation'
import { cn } from '@/utils/theme'
import { card, focusRing, linkText, primaryButton } from '@/utils/ui'

const backLink = cn('mb-3 inline-flex min-h-10 items-center gap-1.5 rounded text-sm text-[var(--theme-text-muted)]', focusRing)

export default function CheckoutPage() {
  const router = useRouter()
  const { lines, restaurant, removeOrdered } = useCartStore()
  const status = useAuthStore(state => state.status)
  const init = useAuthStore(state => state.init)
  const hydrated = useHydrated()
  const blocked = useCartRestaurant(hydrated)
  const [draft, setDraft] = useState<CheckoutDraft>({ addressId: null, instructions: '', promoCode: '' })
  const [placed, setPlaced] = useState<ApiOrder | null>(null)
  // An order can come back after the person has moved to another page.
  const here = useRef(true)
  useEffect(() => {
    here.current = true
    return () => {
      here.current = false
    }
  }, [])
  // Set once the person has moved between steps, so focus follows them.
  const [moved, setMoved] = useState(false)

  const wantsDelivery = router.query.step === 'delivery'
  const ready = hydrated && status !== 'loading'
  const canDeliver = status === 'authenticated' && lines.length > 0
  const onDelivery = ready && wantsDelivery && canDeliver && !placed

  const onDraft = useCallback((change: Partial<CheckoutDraft>) => setDraft(current => ({ ...current, ...change })), [])

  // `?step=delivery` with an empty cart or no session falls back to the cart.
  useEffect(() => {
    if (ready && wantsDelivery && !canDeliver && !placed) void router.replace('/order', undefined, { shallow: true })
  }, [ready, wantsDelivery, canDeliver, placed, router])

  const toDelivery = () => {
    setMoved(true)
    void router.push('/order?step=delivery', undefined, { shallow: true })
  }
  const toCart = () => {
    setMoved(true)
    void router.replace('/order', undefined, { shallow: true })
  }

  const cartHeading = useCallback(
    (node: HTMLHeadingElement | null) => {
      if (moved) node?.focus()
    },
    [moved]
  )

  const content = () => {
    if (placed) return <PlacedOrder order={placed} />
    if (!ready) return <Spinner label="Loading your cart…" />

    if (onDelivery) {
      return (
        <DeliveryStep
          draft={draft}
          onDraft={onDraft}
          blocked={blocked}
          focusHeading={moved}
          onEditCart={toCart}
          onPlaced={(order, ordered) => {
            removeOrdered(ordered)
            // Show what happened rather than pulling them back to checkout.
            if (!here.current) return void router.push(`/orders/${order.id}`)
            setPlaced(order)
            void router.replace('/order', undefined, { shallow: true })
          }}
        />
      )
    }

    if (lines.length === 0) {
      return (
        <EmptyState icon={ShoppingBag} title="Your cart is empty" action={<Link href="/restaurants" className={primaryButton}>Browse restaurants</Link>}>
          Add something tasty and it will show up here.
        </EmptyState>
      )
    }

    const shortBy = restaurant ? restaurant.minOrderAmount - cartSubtotal(lines) : 0
    return (
      <div className="space-y-4">
        <h2 ref={cartHeading} tabIndex={-1} className="sr-only">Your cart</h2>
        {restaurant && (
          <p className="text-sm text-[var(--theme-text-muted)]">
            From{' '}
            <Link href={`/restaurants/${restaurant.slug}`} className={linkText}>
              {restaurant.name}
            </Link>
          </p>
        )}
        {blocked && <InlineError>{blocked}</InlineError>}
        <ul className="space-y-3">
          {lines.map(line => (
            <li key={line.key}>
              <CartLineRow line={line} blocked={blocked !== null} />
            </li>
          ))}
        </ul>
        <div className={cn(card, 'p-4')}>
          <CartTotals />
        </div>

        {shortBy > 0 ? (
          <InlineError>Add {formatPrice(shortBy)} to reach the minimum order.</InlineError>
        ) : !isApiConfigured ? (
          <EmptyState icon={WifiOff} title="Ordering isn’t available here">
            This preview has no ordering service connected, so orders can’t be placed.
          </EmptyState>
        ) : status === 'offline' ? (
          <ErrorState message="We can’t reach the ordering service right now." onRetry={() => void init()} />
        ) : status === 'guest' ? (
          <EmptyState icon={UserRound} title="Sign in to order" action={<Link href={signInPath('/order')} className={primaryButton}>Sign in or sign up</Link>}>
            Your cart will still be here.
          </EmptyState>
        ) : (
          <button type="button" onClick={toDelivery} disabled={blocked !== null} className={cn(primaryButton, 'w-full')}>
            Continue to delivery
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    )
  }

  return (
    <Layout>
      <Head>
        <title>Checkout — Talabat</title>
      </Head>
      <div className="mx-auto max-w-2xl">
        {onDelivery ? (
          <button type="button" onClick={toCart} className={backLink}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to cart
          </button>
        ) : (
          <Link href="/restaurants" className={backLink}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Keep browsing
          </Link>
        )}
        <h1 className="mb-5 text-2xl font-bold tracking-tight">Checkout</h1>
        {content()}
      </div>
    </Layout>
  )
}
