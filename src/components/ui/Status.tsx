/** Empty, error and notice states used across pages. */
import type { ReactNode } from 'react'
import { AlertCircle, type LucideIcon } from 'lucide-react'
import { cn } from '@/utils/theme'
import { card, dangerText, secondaryButton } from '@/utils/ui'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  children?: ReactNode
  action?: ReactNode
  /** Heading level, so the state fits the page outline. */
  as?: 'h1' | 'h2'
}

export function EmptyState({ icon: Icon, title, children, action, as: Heading = 'h2' }: EmptyStateProps) {
  return (
    <div className={cn(card, 'flex flex-col items-center gap-3 px-6 py-12 text-center')}>
      <span className="grid h-16 w-16 place-items-center rounded-full bg-[var(--theme-surface-elevated)]">
        <Icon className="h-7 w-7 text-[var(--theme-text-muted)]" aria-hidden="true" />
      </span>
      <Heading className="text-lg font-semibold text-[var(--theme-text)]">{title}</Heading>
      {children && <p className="max-w-sm text-sm text-[var(--theme-text-muted)]">{children}</p>}
      {action && <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry, as }: { message: string; onRetry: () => void; as?: 'h1' | 'h2' }) {
  return (
    <div role="alert">
      <EmptyState
        as={as}
        icon={AlertCircle}
        title="That didn’t load"
        action={
          <button type="button" onClick={onRetry} className={secondaryButton}>
            Try again
          </button>
        }
      >
        {message}
      </EmptyState>
    </div>
  )
}

export function InlineError({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="alert"
      className={cn('flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm', dangerText, className)}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  )
}

export function Spinner({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-sm text-[var(--theme-text-muted)]">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-orange-700 border-t-transparent motion-reduce:animate-none dark:border-orange-300 dark:border-t-transparent" />
      {label}
    </div>
  )
}
