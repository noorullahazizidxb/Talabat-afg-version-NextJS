import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Banknote, MapPin } from 'lucide-react'
import AddressForm from './AddressForm'
import { CartTotals } from '@/components/cart/CartLines'
import { ErrorState, InlineError, Spinner } from '@/components/ui/Status'
import { useLoad } from '@/hooks/useLoad'
import { useCartStore, type CartLine } from '@/store/cartStore'
import { api, ApiError, errorMessage } from '@/utils/api'
import { cartSubtotal, formatPrice } from '@/utils/pricing'
import { addressSchema, orderSchema, quoteSchema, type ApiOrder } from '@/utils/schemas'
import { cn } from '@/utils/theme'
import { card, dangerText, field, focusRing, primaryButton, secondaryButton, successText } from '@/utils/ui'

/** What the person has entered. Held by the page so it survives going back to the cart. */
export interface CheckoutDraft {
  addressId: string | null
  instructions: string
  promoCode: string
}

/** `randomUUID` needs a secure context; fall back so plain-HTTP previews can still order. */
const newKey = () =>
  typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`

/**
 * The key of an order that may have reached the server. It is kept in session
 * storage, so ordering again after a lost answer and a reload finds that order
 * instead of creating a second one.
 */
const ATTEMPT_KEY = 'talabat-order-attempt'
const ATTEMPT_TTL_MS = 60 * 60 * 1000

interface Attempt {
  fingerprint: string
  key: string
  at: number
}

function readAttempt(fingerprint: string): Attempt | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) ?? 'null') as Attempt | null
    return saved && saved.fingerprint === fingerprint && Date.now() - saved.at < ATTEMPT_TTL_MS ? saved : null
  } catch {
    return null
  }
}

function writeAttempt(attempt: Attempt | null) {
  try {
    if (attempt) sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt))
    else sessionStorage.removeItem(ATTEMPT_KEY)
  } catch {
    /* storage blocked: retries on this screen still reuse the key */
  }
}

const isPromoRefusal = (error: unknown): error is ApiError =>
  error instanceof ApiError && error.status === 400 && /promo code/i.test(error.message)

interface DeliveryStepProps {
  draft: CheckoutDraft
  onDraft: (change: Partial<CheckoutDraft>) => void
  /** `ordered` is what went to the server; the cart may have changed since. */
  onPlaced: (order: ApiOrder, ordered: CartLine[]) => void
  onEditCart: () => void
  /** Set when the restaurant can't take orders. */
  blocked: string | null
  focusHeading?: boolean
}

export default function DeliveryStep({ draft, onDraft, onPlaced, onEditCart, blocked, focusHeading }: DeliveryStepProps) {
  const { lines, restaurant } = useCartStore()
  const [adding, setAdding] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [newTotal, setNewTotal] = useState<number | null>(null)
  const attempt = useRef<Attempt | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [promoInput, setPromoInput] = useState(draft.promoCode)
  const [promoError, setPromoError] = useState<string | null>(null)
  const addresses = useLoad('addresses', () => api.get('/users/me/addresses', { schema: addressSchema.array() }))
  const headingRef = useCallback(
    (node: HTMLHeadingElement | null) => {
      if (focusHeading) node?.focus()
    },
    [focusHeading]
  )

  const list = addresses.status === 'ready' ? addresses.data : []
  // A chosen address that isn't in the list yet is waited for, never swapped for another.
  const selected = draft.addressId ? list.find(a => a.id === draft.addressId) : (list.find(a => a.isDefault) ?? list[0])
  const items = lines.map(line => ({
    menuItemId: line.itemId,
    quantity: line.quantity,
    addonIds: line.addons.length > 0 ? line.addons.map(addon => addon.id) : undefined,
  }))
  const basket =
    restaurant && selected && lines.length > 0
      ? { restaurantId: restaurant.id, deliveryAddressId: selected.id, items, promoCode: draft.promoCode || undefined }
      : null
  // Notes are left out: changing them must not turn a retry into a second order.
  const fingerprint = basket ? JSON.stringify(basket) : ''
  const quote = useLoad(basket ? JSON.stringify(basket) : null, () => api.post('/orders/quote', basket, { schema: quoteSchema }))

  const refusePromo = useCallback(
    (message: string) => {
      setPromoError(message)
      onDraft({ promoCode: '' })
    },
    [onDraft]
  )

  // A refused code is dropped, so the price is worked out again without it.
  const quoteError = quote.status === 'error' ? quote.error : null
  useEffect(() => {
    if (draft.promoCode && isPromoRefusal(quoteError)) refusePromo(quoteError.message)
  }, [quoteError, draft.promoCode, refusePromo])

  if (addresses.status === 'loading') return <Spinner label="Loading your addresses…" />
  if (addresses.status === 'error') return <ErrorState message={addresses.message} onRetry={addresses.retry} />

  const subtotal = cartSubtotal(lines)
  const showForm = adding || list.length === 0
  const priced = quote.status === 'ready' ? quote.data : undefined
  // The server's price has passed its own minimum; the saved prices may be out of date.
  const shortBy = restaurant && !priced ? restaurant.minOrderAmount - subtotal : 0
  const pricesChanged = priced !== undefined && Math.abs(priced.subtotal - subtotal) > 0.005
  const checking = basket !== null && quote.status === 'loading'

  const applyPromo = (event: FormEvent) => {
    event.preventDefault()
    setPromoError(null)
    onDraft({ promoCode: promoInput.trim() })
  }

  const placeOrder = async () => {
    if (!restaurant || !selected || !priced) return
    setPlacing(true)
    setError(null)
    setNewTotal(null)
    try {
      const pending = attempt.current?.fingerprint === fingerprint ? attempt.current : readAttempt(fingerprint)
      if (!pending) {
        // A new order is priced once more, so nobody pays a total they haven't seen.
        const fresh = await api.post('/orders/quote', basket, { schema: quoteSchema })
        if (Math.abs(fresh.total - priced.total) > 0.005) {
          quote.update(() => fresh)
          setNewTotal(fresh.total)
          return
        }
      }
      attempt.current = pending ?? { fingerprint, key: newKey(), at: Date.now() }
      writeAttempt(attempt.current)
      const order = await api.post(
        '/orders',
        {
          restaurantId: restaurant.id,
          deliveryAddressId: selected.id,
          paymentMethod: 'CASH',
          promoCode: draft.promoCode || undefined,
          specialInstructions: draft.instructions.trim() || undefined,
          items,
        },
        { schema: orderSchema, headers: { 'Idempotency-Key': attempt.current.key } }
      )
      attempt.current = null
      writeAttempt(null)
      onPlaced(order, lines)
    } catch (cause) {
      if (draft.promoCode && isPromoRefusal(cause)) refusePromo(cause.message)
      else setError(errorMessage(cause))
      void quote.refresh()
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="delivery-title" className="space-y-3">
        <h2 id="delivery-title" ref={headingRef} tabIndex={-1} className="text-lg font-bold outline-none">
          Deliver to
        </h2>
        {list.length > 0 && (
          <fieldset className="space-y-2">
            <legend className="sr-only">Choose a delivery address</legend>
            {list.map(address => (
              <label key={address.id} className={cn(card, 'flex cursor-pointer items-start gap-3 p-4 has-[:checked]:border-orange-600')}>
                <input type="radio" name="address" checked={selected?.id === address.id} onChange={() => onDraft({ addressId: address.id })} className="mt-1 h-4 w-4 accent-orange-700" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{address.title}</span>
                  <span className="block break-words text-xs text-[var(--theme-text-muted)]">{address.fullAddress}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        {showForm ? (
          <div className={cn(card, 'p-4')}>
            <AddressForm
              onSaved={address => {
                // Shown at once; the reload only brings the server's ordering.
                addresses.update(current => [...current.filter(a => a.id !== address.id), address])
                onDraft({ addressId: address.id })
                setAdding(false)
                void addresses.refresh()
              }}
              onCancel={list.length > 0 ? () => setAdding(false) : undefined}
            />
          </div>
        ) : (
          <button type="button" onClick={() => setAdding(true)} className={secondaryButton}>
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Add another address
          </button>
        )}
      </section>

      <section aria-labelledby="payment-title" className="space-y-3">
        <h2 id="payment-title" className="text-lg font-bold">
          Payment
        </h2>
        <div className={cn(card, 'flex items-center gap-3 p-4')}>
          <Banknote className="h-5 w-5 shrink-0 text-orange-700 dark:text-orange-300" aria-hidden="true" />
          <p className="text-sm">Cash on delivery — pay the driver when your food arrives.</p>
        </div>
        <form onSubmit={applyPromo}>
          <label htmlFor="promo-code" className="mb-1 block text-sm font-medium">
            Promo code (optional)
          </label>
          <div className="flex gap-2">
            <input
              id="promo-code"
              value={promoInput}
              maxLength={40}
              autoComplete="off"
              onChange={e => {
                setPromoInput(e.target.value)
                setPromoError(null)
              }}
              aria-invalid={promoError ? true : undefined}
              aria-describedby="promo-status"
              className={cn(field, 'min-w-0 flex-1')}
            />
            <button type="submit" disabled={!promoInput.trim() || promoInput.trim() === draft.promoCode} className={secondaryButton}>
              Apply
            </button>
          </div>
          <p id="promo-status" role="status" className={cn('mt-1 text-xs empty:hidden', promoError ? dangerText : successText)}>
            {promoError ?? (draft.promoCode && priced ? `Code ${draft.promoCode} applied.` : '')}
          </p>
          {draft.promoCode && (
            <button
              type="button"
              onClick={() => {
                setPromoInput('')
                onDraft({ promoCode: '' })
              }}
              className={cn('min-h-10 rounded text-sm font-medium underline', focusRing)}
            >
              Remove code
            </button>
          )}
        </form>
        <div>
          <label htmlFor="order-notes" className="mb-1 block text-sm font-medium">
            Notes for the restaurant (optional)
          </label>
          <textarea id="order-notes" rows={2} maxLength={500} value={draft.instructions} onChange={e => onDraft({ instructions: e.target.value })} className={cn(field, 'resize-y py-2')} />
        </div>
      </section>

      {pricesChanged && (
        <p role="status" className="rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm">
          Prices changed since you added these items. The total below is the current one.
        </p>
      )}

      <div className={cn(card, 'p-4')}>
        <CartTotals quote={priced} />
      </div>

      {blocked && <InlineError>{blocked}</InlineError>}
      {/* A refused promo code is reported under its own field instead. */}
      {quote.status === 'error' && !(draft.promoCode && isPromoRefusal(quote.error)) && (
        <div className="space-y-2">
          <InlineError>{quote.message}</InlineError>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={quote.retry} className={secondaryButton}>
              Try again
            </button>
            <button type="button" onClick={onEditCart} className={secondaryButton}>
              Edit cart
            </button>
          </div>
        </div>
      )}
      {error && <InlineError>{error}</InlineError>}
      {newTotal !== null && (
        <p role="alert" className="rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm">
          The total is now {formatPrice(newTotal)}. Tap “Place order” again to accept it.
        </p>
      )}

      <button type="button" onClick={() => void placeOrder()} disabled={placing || !priced || showForm || shortBy > 0 || blocked !== null} className={cn(primaryButton, 'w-full')}>
        {placing ? 'Placing your order…' : checking ? 'Checking price…' : priced ? `Place order · ${formatPrice(priced.total)}` : 'Place order'}
      </button>
      {showForm && <p className="text-center text-sm text-[var(--theme-text-muted)]">Save your address to place the order.</p>}
      {shortBy > 0 && (
        <p className="text-center text-sm text-[var(--theme-text-muted)]">Add {formatPrice(shortBy)} to reach the minimum order.</p>
      )}
    </div>
  )
}
