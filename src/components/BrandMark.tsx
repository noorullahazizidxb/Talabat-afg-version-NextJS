import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { cn } from '@/utils/theme'

interface BrandMarkProps {
  className?: string
  /** `onBrand` is the white version for orange backgrounds. */
  variant?: 'default' | 'onBrand'
}

const variants = {
  default: {
    link: 'text-blue-600 dark:text-orange-400 focus-visible:outline-blue-600 dark:focus-visible:outline-orange-400',
    badge: 'bg-blue-600 text-white dark:bg-orange-500 dark:text-gray-950',
  },
  onBrand: {
    link: 'text-white focus-visible:outline-white',
    badge: 'bg-white text-orange-700',
  },
}

/** Wordmark logo: blue in light mode, orange in dark mode, white on the brand colour. */
export default function BrandMark({ className, variant = 'default' }: BrandMarkProps) {
  return (
    <Link
      href="/"
      aria-label="talabat home"
      className={cn(
        'group inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full text-xl font-extrabold tracking-tight sm:text-2xl',
        'focus-visible:outline-2 focus-visible:outline-offset-4',
        variants[variant].link,
        className
      )}
    >
      <span className={cn('grid h-9 w-9 place-items-center rounded-xl transition-transform duration-200 group-hover:-rotate-6 motion-reduce:transition-none', variants[variant].badge)}>
        <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      </span>
      <span>talabat</span>
    </Link>
  )
}
