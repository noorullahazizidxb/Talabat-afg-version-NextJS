import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { AnimatePresence, m } from 'framer-motion'
import { Menu, X, Search, User, Sun, Moon } from 'lucide-react'
import BrandMark from '@/components/BrandMark'
import CartButton from '@/components/cart/CartButton'
import { useHydrated } from '@/hooks/useHydrated'
import { cn, useTheme } from '@/utils/theme'
import { dropdown, dropdownItem, press } from '@/utils/motion'
import { brandBar, brandIconButton, brandMobilePanel, brandPill, brandSearchInput } from './styles'

const menuLinks = [
  { label: 'Restaurants', href: '/restaurants' },
  { label: 'Corporate', href: '/corporate' },
  { label: 'Become a partner', href: '/partner' },
]

export default function MainNavbar() {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { resolvedTheme, toggleTheme } = useTheme()
  const hydrated = useHydrated()
  const isDark = hydrated && resolvedTheme === 'dark'
  const themeLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme'
  const ThemeIcon = isDark ? Sun : Moon

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    setOpen(false)
    void router.push({ pathname: '/restaurants', query: q ? { q } : {} })
  }

  const searchForm = (id: string, className: string) => (
    <form role="search" onSubmit={search} className={cn('relative w-full', className)}>
      <label htmlFor={id} className="sr-only">
        Search restaurants
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white" aria-hidden="true" />
      <input name="q" id={id} type="search" maxLength={100} placeholder="Restaurants or cuisines…" className={brandSearchInput} />
    </form>
  )

  return (
    <header className={brandBar}>
      <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-2.5">
        <BrandMark variant="onBrand" />

        <nav aria-label="Main" className="hidden items-center gap-2 lg:flex">
          {menuLinks.map(link => (
            <Link key={link.href} href={link.href} className={cn(brandPill, 'whitespace-nowrap')}>
              {link.label}
            </Link>
          ))}
        </nav>

        {searchForm('main-navbar-search', 'hidden max-w-md lg:flex')}

        <div className="flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={toggleTheme} className={cn(brandIconButton, 'hidden sm:grid')} aria-label={themeLabel}>
            <ThemeIcon className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link href="/account" aria-label="Your account" className={brandIconButton}>
            <User className="h-5 w-5" aria-hidden="true" />
          </Link>

          <CartButton className={brandIconButton} />

          <m.button
            {...press}
            type="button"
            className={cn(brandIconButton, 'lg:hidden')}
            onClick={() => setOpen(v => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="main-navbar-mobile"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </m.button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <m.div
            id="main-navbar-mobile"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={dropdown}
            className={cn(brandMobilePanel, 'lg:hidden')}
          >
            <div className="container mx-auto space-y-2 px-4 py-3">
              {searchForm('main-navbar-menu-search', 'flex')}
              <nav aria-label="Menu">
                <ul className="space-y-2">
                  {menuLinks.map(link => (
                    <m.li key={link.href} variants={dropdownItem}>
                      <Link href={link.href} className={cn(brandPill, 'h-11 w-full px-4')}>
                        {link.label}
                      </Link>
                    </m.li>
                  ))}
                </ul>
              </nav>
              <button type="button" onClick={toggleTheme} className={cn(brandPill, 'h-11 w-full gap-2 px-4 sm:hidden')}>
                <ThemeIcon className="h-5 w-5" aria-hidden="true" />
                {themeLabel}
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}
