/** Order status rules, mirroring the backend's state machine. */
import { Bike, Check, CheckCircle2, ChefHat, Clock, PackageCheck, XCircle, type LucideIcon } from 'lucide-react'

export type Tone = 'pending' | 'active' | 'done' | 'failed'

const STATUSES: Record<string, { label: string; tone: Tone; icon: LucideIcon }> = {
  PENDING: { label: 'Pending', tone: 'pending', icon: Clock },
  CONFIRMED: { label: 'Confirmed', tone: 'active', icon: Check },
  PREPARING: { label: 'Preparing', tone: 'active', icon: ChefHat },
  READY_FOR_PICKUP: { label: 'Ready for pickup', tone: 'active', icon: PackageCheck },
  OUT_FOR_DELIVERY: { label: 'Out for delivery', tone: 'active', icon: Bike },
  DELIVERED: { label: 'Delivered', tone: 'done', icon: CheckCircle2 },
  CANCELLED: { label: 'Cancelled', tone: 'failed', icon: XCircle },
  REJECTED: { label: 'Rejected', tone: 'failed', icon: XCircle },
}

export const statusMeta = (status: string) =>
  STATUSES[status] ?? { label: status.replace(/_/g, ' ').toLowerCase(), tone: 'pending' as const, icon: Clock }

/** States in which cash can change hands. */
const COLLECTABLE = ['READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED']

export const isCollectable = (status: string) => COLLECTABLE.includes(status)

/**
 * Whether the order can still change on the server, so it is worth asking again.
 * A delivered order stays open until the cash is confirmed by both sides, but
 * only for a day: a restaurant that never confirms mustn't be polled for ever.
 */
export const isLive = (order: { status: string; createdAt?: string; payment?: { status: string } | null }, now = Date.now()) => {
  const { tone } = statusMeta(order.status)
  if (tone === 'failed') return false
  if (tone !== 'done') return true
  const recent = !order.createdAt || now - Date.parse(order.createdAt) < 24 * 60 * 60 * 1000
  return recent && order.payment != null && order.payment.status !== 'CONFIRMED'
}

export const orderNumber = (id: string) => `#${id.slice(-8).toUpperCase()}`
