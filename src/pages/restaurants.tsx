import Head from 'next/head'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { m, AnimatePresence } from 'framer-motion'
import { MapPin, Search, SlidersHorizontal, Store, X } from 'lucide-react'
import Layout from '@/components/Layout'
import CartPill from '@/components/cart/CartPill'
import { EmptyState, ErrorState, InlineError } from '@/components/ui/Status'
import RestaurantCard from '@/components/RestaurantCard'
import FiltersPanel, { FilterChip, countActiveFilters } from '@/components/FiltersPanel'
import { DEFAULT_FILTERS, filterLocally, parseListing, toApiParams, toQuery, type Listing, type RestaurantFilters } from '@/utils/restaurantFilters'
import { usePaged } from '@/hooks/usePaged'
import { useHydrated } from '@/hooks/useHydrated'
import { useLocationStore } from '@/store/locationStore'
import { cn } from '@/utils/theme'
import { api, isApiConfigured } from '@/utils/api'
import { cuisineSchema, paginated, restaurantSchema } from '@/utils/schemas'
import { DEMO_RESTAURANTS } from '@/data/demoData'
import { useLoad } from '@/hooks/useLoad'
import { fadeUp, press, spring } from '@/utils/motion'
import { focusRing, linkText, secondaryButton } from '@/utils/ui'

const SEARCH_DELAY_MS = 300

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]" aria-hidden="true">
      <div className="aspect-[16/9] animate-pulse bg-[var(--theme-border)] motion-reduce:animate-none" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--theme-border)] motion-reduce:animate-none" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--theme-border)] motion-reduce:animate-none" />
        <div className="h-3 w-full animate-pulse rounded bg-[var(--theme-border)] motion-reduce:animate-none" />
      </div>
    </div>
  )
}

export default function RestaurantsPage() {
  const router = useRouter()
  const listing = useMemo(() => parseListing(router.query), [router.query])
  const { search, filters } = listing
  const [filtersOpen, setFiltersOpen] = useState(false)
  const area = useLocationStore(state => state.area)
  const hydrated = useHydrated()

  // The URL is the source of truth; the box only holds what hasn't reached it yet.
  const [typed, setTyped] = useState<string | null>(null)
  const inputValue = typed ?? search

  const writeUrl = useCallback(
    (next: Listing) => void router.replace({ pathname: '/restaurants', query: toQuery(next) }, undefined, { shallow: true, scroll: false }),
    [router]
  )

  useEffect(() => {
    if (typed === null) return
    const timer = window.setTimeout(() => {
      writeUrl({ search: typed, filters, pages: 1 })
      setTyped(null)
    }, SEARCH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [typed, filters, writeUrl])

  const change = (next: RestaurantFilters) => {
    writeUrl({ search: inputValue, filters: next, pages: 1 })
    setTyped(null)
  }

  const key = router.isReady ? JSON.stringify([search, filters]) : null
  const results = usePaged(
    key,
    async page => {
      if (isApiConfigured) return api.get('/restaurants', { params: toApiParams(listing, page), schema: paginated(restaurantSchema) })
      const data = filterLocally(DEMO_RESTAURANTS, listing)
      return { data, meta: { total: data.length, totalPages: 1 } }
    },
    listing.pages
  )

  // Remember how far the person has loaded, so Back and reload show the same list.
  const loadedPages = results.status === 'ready' ? results.pages : null
  useEffect(() => {
    if (loadedPages !== null && loadedPages > listing.pages) writeUrl({ ...listing, pages: loadedPages })
  }, [loadedPages, listing, writeUrl])

  const cuisineList = useLoad('cuisines', () =>
    isApiConfigured
      ? api.get('/cuisines', { schema: cuisineSchema.array() })
      : Promise.resolve([...new Map(DEMO_RESTAURANTS.flatMap(r => r.cuisines).map(c => [c.slug, c])).values()])
  )
  // The chips are a shortcut; without them the list still works.
  const cuisineChips = cuisineList.status === 'ready' ? cuisineList.data.slice(0, 12) : []

  const activeFilterCount = countActiveFilters(filters)
  const filtered = search !== '' || activeFilterCount > 0

  const resetAll = () => {
    setTyped(null)
    writeUrl({ search: '', filters: DEFAULT_FILTERS, pages: 1 })
  }

  const setFilter = <K extends keyof RestaurantFilters>(key: K, val: RestaurantFilters[K]) => change({ ...filters, [key]: val })

  return (
    <Layout className="max-w-none p-0">
      <Head><title>Restaurants near you — Talabat</title></Head>
        <div className="border-b border-[var(--theme-border)] bg-[var(--theme-surface)]">
          <div className="container mx-auto max-w-6xl px-4 py-6">
            <h1 className="mb-4 text-balance text-2xl font-bold tracking-tight text-[var(--theme-text)] md:text-3xl">
              Restaurants near you
            </h1>
            {hydrated && area && (
              <p className="-mt-2 mb-4 flex flex-wrap items-center gap-1.5 text-sm text-[var(--theme-text-muted)]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Delivering to <span className="font-semibold text-[var(--theme-text)]">{area.name}</span> ·
                <Link href="/#location-search" className={cn(linkText, 'inline-flex min-h-10 items-center')}>Change</Link>
              </p>
            )}
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <label htmlFor="restaurant-search" className="sr-only">Search restaurants or cuisines</label>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-text-muted)]" aria-hidden="true" />
                <input id="restaurant-search" type="search" placeholder="Search restaurants or cuisines…" value={inputValue} maxLength={100} onChange={e => setTyped(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-background)] pl-10 pr-11 text-base text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[var(--theme-ring)] [&::-webkit-search-cancel-button]:hidden" />
                <AnimatePresence>
                  {inputValue && (
                    <m.button
                      {...press}
                      type="button"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      onClick={() => {
                        setTyped(null)
                        writeUrl({ search: '', filters, pages: 1 })
                      }}
                      aria-label="Clear search"
                      className={cn('absolute right-1 top-1 grid h-10 w-10 place-items-center rounded-lg text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]', focusRing)}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </m.button>
                  )}
                </AnimatePresence>
              </div>
              <m.button {...press} type="button" onClick={() => setFiltersOpen(v => !v)}
                aria-expanded={filtersOpen} aria-controls="restaurant-filters"
                aria-label={activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : 'Filters'}
                className={cn('flex h-12 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors', focusRing,
                  activeFilterCount > 0 ? 'border-orange-700 bg-orange-700 text-white' : 'border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text)] hover:border-orange-400')}>
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:block">Filters</span>
                <AnimatePresence>
                  {activeFilterCount > 0 && (
                    <m.span key={activeFilterCount} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={spring.snappy}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-white/25 text-xs font-bold">
                      {activeFilterCount}
                    </m.span>
                  )}
                </AnimatePresence>
              </m.button>
            </div>
            {cuisineChips.length > 0 && (
              <div role="group" aria-label="Cuisine" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
                <FilterChip group="cuisine" active={filters.cuisineSlug === ''} onClick={() => setFilter('cuisineSlug', '')}>
                  All
                </FilterChip>
                {cuisineChips.map(c => {
                  const active = filters.cuisineSlug === c.slug
                  return (
                    <FilterChip key={c.id} group="cuisine" active={active} onClick={() => setFilter('cuisineSlug', active ? '' : c.slug)}>
                      {c.name}
                    </FilterChip>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <FiltersPanel
          id="restaurant-filters"
          open={filtersOpen}
          filters={filters}
          onChange={setFilter}
          onReset={() => change(DEFAULT_FILTERS)}
        />

        <div className="container mx-auto max-w-6xl px-4 py-6">
          {!isApiConfigured && (
            <p className="mb-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-elevated)] px-4 py-3 text-sm">
              Sample restaurants — no ordering service is connected, so orders can’t be placed.
            </p>
          )}
          <h2 className="sr-only">Results</h2>
          {results.status === 'error' ? (
            <ErrorState message={results.message} onRetry={results.retry} />
          ) : results.status === 'loading' ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading restaurants">{[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : results.items.length === 0 && !filtered ? (
            <EmptyState icon={Store} title="No restaurants yet">Check back soon.</EmptyState>
          ) : results.items.length === 0 ? (
            <m.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col items-center justify-center gap-3 py-20 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[var(--theme-surface-elevated)]">
                <Search className="h-7 w-7 text-[var(--theme-text-muted)]" aria-hidden="true" />
              </span>
              <p className="text-lg font-semibold text-[var(--theme-text)]">No restaurants found</p>
              <p className="text-sm text-[var(--theme-text-muted)]">Try adjusting your filters or search</p>
              <m.button {...press} type="button" onClick={resetAll} className={cn('mt-2 h-10 rounded-full bg-orange-700 px-5 text-sm font-semibold text-white hover:bg-orange-800', focusRing)}>Clear filters</m.button>
            </m.div>
          ) : (
            <>
              <p className="mb-5 text-sm text-[var(--theme-text-muted)]" aria-live="polite">{results.total} restaurant{results.total !== 1 ? 's' : ''} available</p>
              <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {results.items.map(r => <RestaurantCard key={r.id} restaurant={r} />)}
                </AnimatePresence>
              </ul>
              {results.moreError && <InlineError className="mt-5">{results.moreError}</InlineError>}
              {results.hasMore && (
                <div className="mt-6 text-center">
                  <button type="button" onClick={() => void results.loadMore()} disabled={results.loadingMore} className={secondaryButton}>
                    {results.loadingMore ? 'Loading…' : 'Load more restaurants'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

      <CartPill />
    </Layout>
  )
}
