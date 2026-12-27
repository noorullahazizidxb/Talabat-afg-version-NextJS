'use client'

import { AnimatePresence, m } from 'framer-motion'
import { ShoppingCart } from 'lucide-react'
import { selectItemCount, useCartStore } from '@/store/cartStore'
import { useCartUi } from '@/store/cartUiStore'
import { useHydrated } from '@/hooks/useHydrated'
import { cartSubtotal, formatPrice } from '@/utils/pricing'
import { floatUp, press } from '@/utils/motion'
import { focusRing } from '@/utils/ui'
import { cn } from '@/utils/theme'

/** Floating "view cart" pill for browsing pages. */
export default function CartPill() {
  const count = useCartStore(selectItemCount)
  const lines = useCartStore(state => state.lines)
  const open = useCartUi(state => state.open)
  const hydrated = useHydrated()

  return (
    <AnimatePresence>
      {hydrated && count > 0 && (
        // Centring lives on the wrapper because the pill animates its own transform.
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
          <m.button
            {...press}
            type="button"
            variants={floatUp}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={open}
            className={cn(
              'pointer-events-auto flex h-12 items-center gap-3 rounded-full bg-orange-700 px-6 text-sm font-semibold text-white shadow-2xl shadow-orange-900/30 hover:bg-orange-800',
              focusRing
            )}
          >
            <ShoppingCart className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              View cart · {count} item{count === 1 ? '' : 's'}
            </span>
            <span className="hidden h-4 w-px bg-white/40 sm:block" aria-hidden="true" />
            <span className="hidden whitespace-nowrap tabular-nums sm:block">{formatPrice(cartSubtotal(lines))}</span>
          </m.button>
        </div>
      )}
    </AnimatePresence>
  )
}
