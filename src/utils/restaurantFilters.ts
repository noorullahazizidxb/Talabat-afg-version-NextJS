/** The restaurant list's search and filters, kept in the URL so Back and reload restore them. */
import * as z from 'zod'
import type { ApiRestaurant } from './schemas'

export const SORT_KEYS = ['rating', 'deliveryTime', 'deliveryFee', 'name'] as const
export type SortKey = (typeof SORT_KEYS)[number]

export interface RestaurantFilters {
  cuisineSlug: string
  freeDelivery: boolean
  openNow: boolean
  sortBy: SortKey
}

export const DEFAULT_FILTERS: RestaurantFilters = { cuisineSlug: '', freeDelivery: false, openNow: false, sortBy: 'rating' }

export const PAGE_SIZE = 24
/** Caps how many pages a hand-edited URL can ask for at once. */
const MAX_RESTORED_PAGES = 10

const querySchema = z.object({
  q: z.string().max(100).catch(''),
  cuisine: z.string().max(100).catch(''),
  sort: z.enum(SORT_KEYS).catch('rating'),
  free: z.literal('1').optional().catch(undefined),
  open: z.literal('1').optional().catch(undefined),
  pages: z.coerce.number().int().min(1).max(MAX_RESTORED_PAGES).catch(1),
})

export interface Listing {
  search: string
  filters: RestaurantFilters
  pages: number
}

export function parseListing(query: Record<string, string | string[] | undefined>): Listing {
  const { q, cuisine, sort, free, open, pages } = querySchema.parse(query)
  return {
    search: q,
    filters: { cuisineSlug: cuisine, sortBy: sort, freeDelivery: free === '1', openNow: open === '1' },
    pages,
  }
}

/** Defaults are left out so the plain page keeps a plain URL. */
export function toQuery({ search, filters, pages }: Listing): Record<string, string> {
  const query: Record<string, string> = {}
  if (search) query.q = search
  if (filters.cuisineSlug) query.cuisine = filters.cuisineSlug
  if (filters.sortBy !== DEFAULT_FILTERS.sortBy) query.sort = filters.sortBy
  if (filters.freeDelivery) query.free = '1'
  if (filters.openNow) query.open = '1'
  if (pages > 1) query.pages = String(pages)
  return query
}

export const toApiParams = ({ search, filters }: Listing, page: number) => ({
  page,
  limit: PAGE_SIZE,
  search: search.trim() || undefined,
  cuisineSlug: filters.cuisineSlug || undefined,
  sortBy: filters.sortBy,
  isOpen: filters.openNow ? true : undefined,
  maxDeliveryFee: filters.freeDelivery ? 0 : undefined,
})

/** The same rules for the built-in sample restaurants, which have no server. */
export function filterLocally(restaurants: ApiRestaurant[], { search, filters }: Listing) {
  const term = search.trim().toLowerCase()
  const list = restaurants.filter(
    r =>
      (!term || r.name.toLowerCase().includes(term) || r.cuisines.some(c => c.name.toLowerCase().includes(term))) &&
      (!filters.cuisineSlug || r.cuisines.some(c => c.slug === filters.cuisineSlug)) &&
      (!filters.freeDelivery || r.deliveryFee === 0) &&
      (!filters.openNow || r.isOpen)
  )
  const by: Record<SortKey, (a: ApiRestaurant, b: ApiRestaurant) => number> = {
    rating: (a, b) => b.rating - a.rating,
    deliveryTime: (a, b) => a.estimatedDeliveryTime - b.estimatedDeliveryTime,
    deliveryFee: (a, b) => a.deliveryFee - b.deliveryFee,
    name: (a, b) => a.name.localeCompare(b.name),
  }
  return list.sort(by[filters.sortBy])
}
