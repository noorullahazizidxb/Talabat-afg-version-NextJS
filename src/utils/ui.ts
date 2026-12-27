/** Shared class strings so controls look and focus the same on every page. */
export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-ring)]'

export const card = 'rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]'

export const primaryButton = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`

export const secondaryButton = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-5 text-sm font-semibold text-[var(--theme-text)] transition-colors hover:border-orange-400 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`

export const field =
  'min-h-11 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 text-base text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[var(--theme-ring)] aria-[invalid=true]:border-red-600'

export const linkText = `rounded font-semibold text-orange-700 hover:underline dark:text-orange-300 ${focusRing}`

export const dangerText = 'text-red-700 dark:text-red-300'
export const successText = 'text-emerald-700 dark:text-emerald-300'
