import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { orderNumber } from '@/utils/orders'
import { formatPrice } from '@/utils/pricing'
import type { ApiOrder } from '@/utils/schemas'
import { cn } from '@/utils/theme'
import { primaryButton, secondaryButton, successText } from '@/utils/ui'

export default function PlacedOrder({ order }: { order: ApiOrder }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  return (
    <div className="py-8 text-center">
      <CheckCircle2 className={cn('mx-auto mb-4 h-16 w-16', successText)} aria-hidden="true" />
      <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">Order placed</h2>
      <p className="mt-2 text-[var(--theme-text-muted)]">
        Order {orderNumber(order.id)} · {formatPrice(order.total)}, cash on delivery
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href={`/orders/${order.id}`} className={primaryButton}>
          Track this order
        </Link>
        <Link href="/restaurants" className={secondaryButton}>
          Back to restaurants
        </Link>
      </div>
    </div>
  )
}
