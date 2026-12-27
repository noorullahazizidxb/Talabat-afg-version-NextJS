'use client'

import { ShoppingCart } from 'lucide-react'
import { selectItemCount, useCartStore } from '@/store/cartStore'
import { useCartUi } from '@/store/cartUiStore'
import { useHydrated } from '@/hooks/useHydrated'
import { cn } from '@/utils/theme'

/** Header cart button with a live item count. */
export default function CartButton({ className }: { className: string }) {
  const count = useCartStore(selectItemCount)
  const open = useCartUi(state => state.open)
  // The cart lives in localStorage, which the server can't see.
  const shown = useHydrated() ? count : 0

  return (
    <button
      type="button"
      onClick={open}
      aria-label={shown > 0 ? `Open cart, ${shown} item${shown === 1 ? '' : 's'}` : 'Open cart'}
      className={cn(className, 'relative')}
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      {shown > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-orange-700 px-1 text-[11px] font-bold text-white ring-2 ring-[var(--theme-background)]">
          {shown > 99 ? '99+' : shown}
        </span>
      )}
    </button>
  )
}
