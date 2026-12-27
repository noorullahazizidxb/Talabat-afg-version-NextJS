import { cn } from '@/utils/theme'
import { statusMeta, type Tone } from '@/utils/orders'

const tones: Record<Tone, string> = {
  pending: 'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200',
  active: 'bg-orange-100 text-orange-900 dark:bg-orange-500/15 dark:text-orange-200',
  done: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200',
  failed: 'bg-red-100 text-red-900 dark:bg-red-500/15 dark:text-red-200',
}

/** Status with colour and icon. Changes are announced to screen readers. */
export default function StatusBadge({ status }: { status: string }) {
  const { label, tone, icon: Icon } = statusMeta(status)
  return (
    <span aria-live="polite" aria-atomic="true" className="shrink-0">
      <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', tones[tone])}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">Order status: </span>
        {label}
      </span>
    </span>
  )
}
