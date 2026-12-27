import { useCallback, useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import { m } from 'framer-motion'
import {
  Star, Clock, Truck, MapPin, Plus, Minus,
  Search, Tag, Store,
  Flame, ArrowLeft, ShoppingBag,
} from 'lucide-react'
import Layout from '@/components/Layout'
import CartPill from '@/components/cart/CartPill'
import AppDialog from '@/components/ui/AppDialog'
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Status'
import { cn } from '@/utils/theme'
import { api, ApiError, isApiConfigured } from '@/utils/api'
import { menuSchema, restaurantSchema, type ApiMenuCategory, type ApiMenuItem, type ApiRestaurant } from '@/utils/schemas'
import { MAX_QUANTITY, selectItemCount, useCartStore, type CartAddon, type NewCartItem } from '@/store/cartStore'
import { toCartRestaurant } from '@/utils/cartRestaurant'
import { orderBlockReason } from '@/utils/restaurantRules'
import { useHeaderHeight, useScrollSpy } from '@/hooks/useScrollSpy'
import { useHydrated } from '@/hooks/useHydrated'
import { useLoad } from '@/hooks/useLoad'
import { DEMO_MENU, DEMO_RESTAURANTS } from '@/data/demoData'
import { formatPrice, itemPrice } from '@/utils/pricing'
import { countSwap, fadeUp, press, revealViewport, spring, staggerContainer } from '@/utils/motion'
import { focusRing, primaryButton } from '@/utils/ui'

// Only needed for items with options.
const ItemOptionsDialog = dynamic(() => import('@/components/cart/ItemOptionsDialog'), { ssr: false })

async function loadRestaurant(slug: string): Promise<{ restaurant: ApiRestaurant; menu: ApiMenuCategory[] } | null> {
  if (!isApiConfigured) {
    const restaurant = DEMO_RESTAURANTS.find(r => r.slug === slug)
    return restaurant ? { restaurant, menu: DEMO_MENU } : null
  }
  const path = `/restaurants/${encodeURIComponent(slug)}`
  try {
    const [restaurant, menu] = await Promise.all([
      api.get(path, { schema: restaurantSchema }),
      api.get(`${path}/menu`, { schema: menuSchema }),
    ])
    return { restaurant, menu }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function RatingBadge({ rating, count }: { rating: number; count: number }) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--theme-text)]">
      <Star className="h-4 w-4 fill-[var(--theme-accent)] text-[var(--theme-accent)]" aria-hidden="true" />
      {rating.toFixed(1)}
      <span className="font-normal text-[var(--theme-text-muted)]">({count.toLocaleString()})</span>
    </span>
  )
}

function StatPill({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--theme-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--theme-text)]">
      <Icon className="h-3.5 w-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
      {label}
    </span>
  )
}

interface MenuItemCardProps {
  item: ApiMenuItem
  /** Why the restaurant can't take orders, or `null`. */
  blocked: string | null
  onAdd: (item: ApiMenuItem) => void
}

function MenuItemCard({ item, blocked, onAdd }: MenuItemCardProps) {
  const lines = useCartStore(state => state.lines)
  const setQuantity = useCartStore(state => state.setQuantity)
  const hydrated = useHydrated()
  const own = hydrated ? lines.filter(line => line.itemId === item.id) : []
  const quantity = own.reduce((sum, line) => sum + line.quantity, 0)
  const unavailable = !item.isAvailable
  // Items with add-ons can be in the cart several ways, so the stepper only covers plain items.
  const stepper = quantity > 0 && item.addons.length === 0
  // Adding swaps the button for the stepper (and back), which would drop keyboard focus.
  const focusNext = useRef<'plus' | 'add' | null>(null)
  const takeFocus = useCallback((which: 'plus' | 'add', node: HTMLButtonElement | null) => {
    if (node && focusNext.current === which) {
      focusNext.current = null
      node.focus()
    }
  }, [])
  const plusRef = useCallback((node: HTMLButtonElement | null) => takeFocus('plus', node), [takeFocus])
  const addRef = useCallback((node: HTMLButtonElement | null) => takeFocus('add', node), [takeFocus])

  return (
    <m.li
      variants={fadeUp}
      className={cn(
        'flex gap-4 rounded-2xl border p-4 transition-[border-color,box-shadow] duration-200',
        'border-[var(--theme-border)] bg-[var(--theme-surface)] hover:shadow-md',
        quantity > 0 && 'border-orange-300 dark:border-orange-500/50',
        unavailable && 'opacity-60'
      )}
    >
      <div className="min-w-0 flex-1">
        {item.isFeatured && (
          <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-800 dark:bg-orange-500/15 dark:text-orange-300">
            <Flame className="h-3 w-3" aria-hidden="true" /> Popular
          </span>
        )}
        <h3 className="text-sm font-semibold text-[var(--theme-text)]">{item.name}</h3>
        {item.description && (
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[var(--theme-text-muted)]">{item.description}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-bold tabular-nums text-orange-700 dark:text-orange-300">
            {formatPrice(itemPrice(item))}
          </span>
          {itemPrice(item) < item.price && (
            <span className="text-xs tabular-nums text-[var(--theme-text-muted)] line-through">
              {formatPrice(item.price)}
            </span>
          )}
          {quantity > 0 && item.addons.length > 0 && (
            <span className="text-xs font-semibold text-orange-700 dark:text-orange-300">{quantity} in cart</span>
          )}
          {!!item.calories && (
            <span className="text-xs text-[var(--theme-text-muted)]">{item.calories} kcal</span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end justify-between gap-3">
        {item.imageUrl && (
          <div className="relative h-20 w-20 overflow-hidden rounded-xl">
            <Image src={item.imageUrl} alt="" fill className="object-cover" sizes="80px" />
          </div>
        )}
        {unavailable ? (
          <span className="text-xs font-semibold text-[var(--theme-text-muted)]">Sold out</span>
        ) : stepper ? (
          <m.div
            variants={countSwap}
            initial="hidden"
            animate="visible"
            className="flex items-center rounded-full bg-orange-700 text-white shadow-sm"
          >
            <button type="button" onClick={() => { if (quantity === 1) focusNext.current = 'add'; setQuantity(own[0].key, quantity - 1) }} aria-label={`Remove one ${item.name}`} className={cn('grid h-10 w-10 place-items-center rounded-full hover:bg-orange-800', focusRing)}>
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="w-5 text-center text-sm font-bold tabular-nums" aria-live="polite">{quantity}</span>
            <button ref={plusRef} type="button" onClick={() => setQuantity(own[0].key, quantity + 1)} disabled={blocked !== null || quantity >= MAX_QUANTITY} title={blocked ?? undefined} aria-label={`Add one more ${item.name}`} className={cn('grid h-10 w-10 place-items-center rounded-full hover:bg-orange-800 disabled:opacity-50', focusRing)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </m.div>
        ) : (
          <m.button
            {...press}
            ref={addRef}
            type="button"
            onClick={() => {
              if (item.addons.length === 0) focusNext.current = 'plus'
              onAdd(item)
            }}
            disabled={blocked !== null}
            title={blocked ?? undefined}
            aria-label={`Add ${item.name} to cart`}
            className={cn('flex h-10 items-center gap-1 rounded-full bg-orange-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-50', focusRing)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </m.button>
        )}
      </div>
    </m.li>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function RestaurantDetailPage() {
  const router = useRouter()
  const slug = typeof router.query.slug === 'string' ? router.query.slug : null
  const page = useLoad(slug, () => loadRestaurant(slug as string))

  if (page.status === 'ready' && page.data) {
    // Keyed so search and tab state reset when moving between restaurants.
    return <RestaurantMenu key={page.data.restaurant.id} {...page.data} />
  }

  return (
    <Layout>
      <Head><title>Restaurant — Talabat</title></Head>
      <div className="mx-auto max-w-2xl">
        {page.status === 'loading' ? (
          <Spinner label="Loading the menu…" />
        ) : page.status === 'error' ? (
          <ErrorState as="h1" message={page.message} onRetry={page.retry} />
        ) : (
          <EmptyState
            as="h1"
            icon={Store}
            title="Restaurant not found"
            action={<Link href="/restaurants" className={primaryButton}>Browse restaurants</Link>}
          >
            It may have closed or changed its address.
          </EmptyState>
        )}
      </div>
    </Layout>
  )
}

function RestaurantMenu({ restaurant, menu }: { restaurant: ApiRestaurant; menu: ApiMenuCategory[] }) {
  const router = useRouter()
  const [menuSearch, setMenuSearch] = useState('')
  const [choosing, setChoosing] = useState<ApiMenuItem | null>(null)
  const [conflict, setConflict] = useState<{ item: NewCartItem; quantity: number } | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const { add, replace, restaurant: cartRestaurant } = useCartStore()

  const cartInfo = toCartRestaurant(restaurant)
  const blocked = orderBlockReason(restaurant)

  const headerHeight = useHeaderHeight()
  const tabs = useRef<HTMLElement>(null)
  const [tabsHeight, setTabsHeight] = useState(0)
  useEffect(() => setTabsHeight(tabs.current?.offsetHeight ?? 0), [])
  const spyOffset = headerHeight + tabsHeight
  const activeSection = useScrollSpy(menu.map(cat => `cat-${cat.id}`), spyOffset)

  // Keep the current tab in sight without touching the page's own scroll.
  useEffect(() => {
    const strip = tabs.current?.firstElementChild
    const tab = strip?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!strip || !tab) return
    strip.scrollTo?.({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2 })
  }, [activeSection])

  /** Says what happened, for people who can't see the cart change. */
  const announce = (name: string) => {
    const count = selectItemCount(useCartStore.getState())
    setAnnouncement(`Added ${name}. ${count} item${count === 1 ? '' : 's'} in your cart.`)
  }

  const addToCart = (item: ApiMenuItem, addons: CartAddon[], quantity = 1) => {
    const entry: NewCartItem = { itemId: item.id, name: item.name, unitPrice: itemPrice(item), image: item.imageUrl, addons }
    if (add(cartInfo, entry, quantity) === 'conflict') setConflict({ item: entry, quantity })
    else announce(item.name)
  }

  const onAdd = (item: ApiMenuItem) => (item.addons.length > 0 ? setChoosing(item) : addToCart(item, []))

  const term = menuSearch.trim().toLowerCase()
  const filteredMenu = menu
    .map(cat => ({
      ...cat,
      items: cat.items.filter(
        item => !term || item.name.toLowerCase().includes(term) || item.description?.toLowerCase().includes(term)
      ),
    }))
    .filter(cat => cat.items.length > 0)

  const displayRest = restaurant

  return (
    <Layout className="max-w-none p-0">
      <Head>
        <title>{`${displayRest.name} — Talabat`}</title>
        <meta key="description" name="description" content={displayRest.description ?? `Order from ${displayRest.name} on Talabat`} />
      </Head>

      <div>
        {!isApiConfigured && (
          <p className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-elevated)] px-4 py-2 text-center text-sm">
            Sample menu — no ordering service is connected, so orders can’t be placed.
          </p>
        )}
        {/* Hero */}
        <div className="relative h-56 md:h-72 overflow-hidden bg-[var(--theme-surface-elevated)]">
          {displayRest.coverImageUrl ? (
            <Image src={displayRest.coverImageUrl} alt={displayRest.name} fill className="object-cover" priority />
          ) : (
            <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, var(--theme-brand-start), var(--theme-brand-end))' }} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="absolute top-4 left-4">
            <m.button
              {...press}
              type="button"
              onClick={() => (window.history.length > 1 ? router.back() : void router.push('/restaurants'))}
              className="flex h-10 items-center gap-1.5 rounded-full bg-black/45 px-4 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </m.button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-5">
            <div className="flex items-end gap-4">
              {displayRest.logoUrl && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-white shadow-lg">
                  <Image src={displayRest.logoUrl} alt={displayRest.name} fill className="object-cover" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h1 className="line-clamp-2 break-words text-2xl font-extrabold tracking-tight text-white drop-shadow-md md:text-4xl">{displayRest.name}</h1>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className={cn(
                    'text-xs font-semibold rounded-full px-2 py-0.5',
                    displayRest.isOpen
                      ? 'bg-emerald-500/25 text-emerald-100 border border-emerald-300/50'
                      : 'bg-red-500/25 text-red-100 border border-red-300/50'
                  )}>
                    {displayRest.isOpen ? 'Open Now' : 'Closed'}
                  </span>
                  {displayRest.cuisines?.map(c => (
                    <span key={c.id} className="text-xs text-white/90">{c.name}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="border-b border-[var(--theme-border)] bg-[var(--theme-surface)]">
          <div className="container mx-auto max-w-4xl px-4">
            <div tabIndex={0} role="group" aria-label="Restaurant details" className="-mx-4 flex items-center gap-3 overflow-x-auto px-4 py-3 [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--theme-ring)]">
              <RatingBadge rating={displayRest.rating} count={displayRest.reviewCount} />
              <div className="h-4 w-px shrink-0 bg-[var(--theme-border)]" aria-hidden="true" />
              <StatPill icon={Clock} label={`${displayRest.estimatedDeliveryTime} min`} />
              <StatPill
                icon={Truck}
                label={displayRest.deliveryFee === 0
                  ? 'Free delivery'
                  : `${formatPrice(displayRest.deliveryFee)} delivery`}
              />
              <StatPill icon={ShoppingBag} label={`Min ${formatPrice(displayRest.minOrderAmount)}`} />
              {displayRest.acceptsCash && <StatPill icon={Tag} label="Cash accepted" />}
              <div className="flex shrink-0 items-center gap-1.5 text-xs text-[var(--theme-text-muted)]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="truncate max-w-40">{displayRest.address}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-4xl px-4 py-6">
          {blocked && (
            <p role="status" className="mb-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-elevated)] px-4 py-3 text-sm">
              {blocked} You can look at the menu, but not order.
            </p>
          )}
          {/* Menu search */}
          <div className="relative mb-5">
            <label htmlFor="menu-search" className="sr-only">Search the menu</label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-muted)]" aria-hidden="true" />
            <input
              id="menu-search"
              type="search"
              placeholder="Search the menu…"
              value={menuSearch}
              onChange={e => setMenuSearch(e.target.value)}
              className={cn(
                'h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] pl-10 pr-4',
                'text-base text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)]',
                'focus:outline-none focus:ring-2 focus:ring-[var(--theme-ring)] focus:border-transparent',
                'transition-shadow'
              )}
            />
          </div>

          {/* Category tabs */}
          {menu.length > 1 && (
            <nav
              ref={tabs}
              aria-label="Menu categories"
              style={{ top: headerHeight }}
              className="sticky z-20 -mx-4 mb-6 border-b border-[var(--theme-border)] bg-[var(--theme-background)]/90 px-4 py-2 backdrop-blur-md"
            >
              <div className="relative flex gap-2 overflow-x-auto py-0.5 [scrollbar-width:none]">
                {menu.map(cat => {
                  const active = activeSection === `cat-${cat.id}`
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-current={active ? 'true' : undefined}
                      onClick={() => {
                        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                        document.getElementById(`cat-${cat.id}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
                      }}
                      className={cn(
                        'relative isolate h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-200',
                        focusRing,
                        active
                          ? 'text-white'
                          : 'border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-muted)] hover:border-orange-400 hover:text-[var(--theme-text)]'
                      )}
                    >
                      {active && (
                        <m.span
                          layoutId="menu-category-pill"
                          transition={spring.layout}
                          className="absolute inset-0 -z-10 rounded-full bg-orange-700 shadow-sm"
                        />
                      )}
                      {cat.name}
                    </button>
                  )
                })}
              </div>
            </nav>
          )}

          {/* Menu sections */}
          <div className="space-y-8">
            {filteredMenu.length === 0 ? (
              <div className="py-12 text-center text-[var(--theme-text-muted)]" role="status">
                <Search className="mx-auto mb-3 h-10 w-10 opacity-30" aria-hidden="true" />
                <p>{menu.length === 0 ? 'The menu isn’t available yet.' : 'No items match your search'}</p>
              </div>
            ) : (
              filteredMenu.map(cat => (
                <section key={cat.id} id={`cat-${cat.id}`} aria-labelledby={`cat-${cat.id}-title`} style={{ scrollMarginTop: spyOffset }}>
                  <h2 id={`cat-${cat.id}-title`} className="mb-3 flex items-baseline gap-2 text-lg font-bold text-[var(--theme-text)]">
                    {cat.name}
                    <span className="text-sm font-normal text-[var(--theme-text-muted)]">{cat.items.length}</span>
                  </h2>
                  <m.ul
                    initial="hidden"
                    whileInView="visible"
                    viewport={revealViewport}
                    variants={staggerContainer(0.05)}
                    className="grid gap-3 sm:grid-cols-2"
                  >
                    {cat.items.map(item => (
                      <MenuItemCard key={item.id} item={item} blocked={blocked} onAdd={onAdd} />
                    ))}
                  </m.ul>
                </section>
              ))
            )}
          </div>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">{announcement}</p>
      <CartPill />

      {choosing && (
        <ItemOptionsDialog
          item={choosing}
          onClose={() => setChoosing(null)}
          onConfirm={(addons, quantity) => {
            addToCart(choosing, addons, quantity)
            setChoosing(null)
          }}
        />
      )}

      <AppDialog isOpen={conflict !== null} onClose={() => setConflict(null)} title="Start a new cart?">
        <p className="text-sm text-[var(--theme-text-muted)]">
          Your cart has items from {cartRestaurant?.name || 'another restaurant'}. Ordering from {restaurant.name} will empty it.
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setConflict(null)} className={cn('min-h-11 rounded-xl border border-[var(--theme-border)] px-5 text-sm font-semibold', focusRing)}>
            Keep my cart
          </button>
          <button
            type="button"
            className={primaryButton}
            onClick={() => {
              if (conflict) {
                  replace(cartInfo, conflict.item, conflict.quantity)
                  announce(conflict.item.name)
                }
              setConflict(null)
            }}
          >
            Start new cart
          </button>
        </div>
      </AppDialog>
    </Layout>
  )
}
