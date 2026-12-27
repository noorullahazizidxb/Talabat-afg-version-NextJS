'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowRight, ShoppingBag, ShoppingCart, X } from 'lucide-react'
import { selectItemCount, useCartStore, type CartLine, type CartRestaurant } from '@/store/cartStore'
import { useCartRestaurant } from '@/hooks/useCartRestaurant'
import { CartLineRow, CartTotals, iconButton } from './CartLines'
import { InlineError } from '@/components/ui/Status'
import { useCartUi } from '@/store/cartUiStore'
import { cartSubtotal, formatPrice } from '@/utils/pricing'
import { cn } from '@/utils/theme'
import { drawer, fadeIn, listItem, press, spring } from '@/utils/motion'
import { focusRing, primaryButton } from '@/utils/ui'

export default function CartDrawer() {
  const { isOpen, close } = useCartUi()
  const { lines, restaurant, clear, restore } = useCartStore()
  const count = useCartStore(selectItemCount)
  const blocked = useCartRestaurant(isOpen)
  const [cleared, setCleared] = useState<{ restaurant: CartRestaurant | null; lines: CartLine[] } | null>(null)

  useEffect(() => {
    if (!cleared) return
    const timer = window.setTimeout(() => setCleared(null), 6000)
    return () => window.clearTimeout(timer)
  }, [cleared])

  const clearAll = () => {
    setCleared({ restaurant, lines })
    clear()
  }
  const undo = () => {
    if (cleared) restore(cleared)
    setCleared(null)
  }

  const subtotal = cartSubtotal(lines)
  const threshold = restaurant?.freeDeliveryThreshold
  const shortBy = restaurant ? restaurant.minOrderAmount - subtotal : 0

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog static open onClose={close} className="relative z-[55]">
          <m.div variants={fadeIn} initial="hidden" animate="visible" exit="exit" className="fixed inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" />
          <DialogPanel
            as={m.div}
            variants={drawer}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-[var(--theme-border)] bg-[var(--theme-background)] text-[var(--theme-text)] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--theme-border)] px-4 py-3">
              <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
                <ShoppingCart className="h-5 w-5 text-orange-700 dark:text-orange-300" aria-hidden="true" />
                Your cart
                {count > 0 && <span className="text-sm font-normal text-[var(--theme-text-muted)]">({count})</span>}
              </DialogTitle>
              <div className="flex items-center gap-1">
                {lines.length > 0 && (
                  <button type="button" onClick={clearAll} className={cn('h-10 rounded-full px-3 text-xs font-medium text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]', focusRing)}>
                    Clear all
                  </button>
                )}
                <button type="button" onClick={close} aria-label="Close cart" className={iconButton}>
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
              {cleared && lines.length === 0 && (
                <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-elevated)] px-4 py-2 text-sm">
                  Cart cleared
                  <button type="button" autoFocus onClick={undo} className={cn('min-h-10 rounded px-3 font-semibold underline', focusRing)}>
                    Undo
                  </button>
                </div>
              )}
              {blocked && lines.length > 0 && <InlineError className="mb-3">{blocked}</InlineError>}
              {lines.length === 0 ? (
                <div className="flex min-h-[60%] flex-col items-center justify-center gap-4 text-center">
                  <ShoppingBag className="h-10 w-10 text-[var(--theme-text-muted)]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Your cart is empty</p>
                    <p className="mt-1 text-sm text-[var(--theme-text-muted)]">Add items from a restaurant to get started.</p>
                  </div>
                  <Link href="/restaurants" onClick={close} className={primaryButton}>
                    Browse restaurants
                  </Link>
                </div>
              ) : (
                <>
                  {restaurant?.name && <p className="mb-3 text-sm text-[var(--theme-text-muted)]">From {restaurant.name}</p>}
                  <ul className="space-y-3">
                    <AnimatePresence initial={false} mode="popLayout">
                      {lines.map(line => (
                        <m.li key={line.key} layout variants={listItem} initial="hidden" animate="visible" exit="exit" transition={spring.layout}>
                          <CartLineRow line={line} blocked={blocked !== null} />
                        </m.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </>
              )}
            </div>

            {lines.length > 0 && (
              <div className="space-y-3 border-t border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-4">
                {shortBy > 0 ? (
                  <p className="text-xs text-[var(--theme-text-muted)]">Add {formatPrice(shortBy)} to reach the minimum order.</p>
                ) : (
                  threshold &&
                  subtotal < threshold && (
                    <p className="text-xs text-[var(--theme-text-muted)]">Add {formatPrice(threshold - subtotal)} for free delivery.</p>
                  )
                )}
                <CartTotals />
                <m.div {...press} tabIndex={-1}>
                  <Link href="/order" onClick={close} className={cn(primaryButton, 'w-full')}>
                    Checkout
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </m.div>
              </div>
            )}
          </DialogPanel>
        </Dialog>
      )}
    </AnimatePresence>
  )
}
