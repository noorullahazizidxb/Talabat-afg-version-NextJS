import Image from 'next/image'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { MAX_QUANTITY, useCartStore, type CartLine } from '@/store/cartStore'
import { cartSubtotal, deliveryFeeFor, formatPrice, lineTotal } from '@/utils/pricing'
import { cn } from '@/utils/theme'
import { card, focusRing, successText } from '@/utils/ui'

export const iconButton = cn(
  'grid h-10 w-10 place-items-center rounded-full text-[var(--theme-text-muted)] transition-colors hover:text-[var(--theme-text)] disabled:opacity-40',
  focusRing
)

/** Quantity stepper shared by the drawer and checkout. `blocked` stops adding more. */
export function CartLineRow({ line, blocked }: { line: CartLine; blocked?: boolean }) {
  const { setQuantity, remove } = useCartStore()

  return (
    <div className={cn(card, 'flex gap-3 rounded-xl p-3')}>
      {line.image && (
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
          <Image src={line.image} alt="" fill sizes="64px" className="object-cover" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-semibold">{line.name}</p>
        {line.addons.length > 0 && (
          <p className="mt-0.5 break-words text-xs text-[var(--theme-text-muted)]">
            {line.addons.map(addon => addon.name).join(', ')}
          </p>
        )}
        <p className="mt-1 text-sm font-semibold tabular-nums">{formatPrice(lineTotal(line))}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end justify-between gap-1">
        <button type="button" onClick={() => remove(line.key)} aria-label={`Remove ${line.name}`} className={cn(iconButton, '-mr-2 -mt-2')}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="flex items-center rounded-full border border-[var(--theme-border)]">
          <button type="button" onClick={() => setQuantity(line.key, line.quantity - 1)} aria-label={`Decrease ${line.name} quantity`} className={iconButton}>
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">
            {line.quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity(line.key, line.quantity + 1)}
            disabled={blocked || line.quantity >= MAX_QUANTITY}
            aria-label={`Increase ${line.name} quantity`}
            className={iconButton}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

/** Totals from the local price rules, or the server's quote when one is given. */
export function CartTotals({ quote }: { quote?: { subtotal: number; deliveryFee: number; discount: number; total: number } }) {
  const { lines, restaurant } = useCartStore()
  const subtotal = quote?.subtotal ?? cartSubtotal(lines)
  const deliveryFee = quote?.deliveryFee ?? deliveryFeeFor(restaurant, subtotal)
  const discount = quote?.discount ?? 0
  const total = quote?.total ?? subtotal + deliveryFee

  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between gap-3 text-[var(--theme-text-muted)]">
        <dt>Subtotal</dt>
        <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-3 text-[var(--theme-text-muted)]">
        <dt>Delivery</dt>
        <dd className={cn('tabular-nums', deliveryFee === 0 && cn('font-medium', successText))}>
          {deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
        </dd>
      </div>
      {discount > 0 && (
        <div className="flex justify-between gap-3 text-[var(--theme-text-muted)]">
          <dt>Discount</dt>
          <dd className={cn('tabular-nums font-medium', successText)}>−{formatPrice(discount)}</dd>
        </div>
      )}
      <div className="flex justify-between gap-3 border-t border-[var(--theme-border)] pt-2 text-base font-semibold">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatPrice(total)}</dd>
      </div>
    </dl>
  )
}
