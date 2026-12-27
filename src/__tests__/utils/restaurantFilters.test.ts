import { DEFAULT_FILTERS, parseListing, toApiParams, toQuery } from '@/utils/restaurantFilters'

it('round-trips the search and filters through the URL', () => {
  const listing = {
    search: 'arz',
    filters: { cuisineSlug: 'lebanese', sortBy: 'name' as const, freeDelivery: true, openNow: true },
    pages: 3,
  }
  expect(parseListing(toQuery(listing))).toEqual(listing)
})

it('leaves a plain page with a plain URL', () => {
  expect(toQuery({ search: '', filters: DEFAULT_FILTERS, pages: 1 })).toEqual({})
})

it('ignores nonsense typed into the URL', () => {
  expect(parseListing({ sort: 'DROP', pages: '9999', free: 'yes', q: ['a', 'b'] })).toEqual({
    search: '',
    filters: DEFAULT_FILTERS,
    pages: 1,
  })
})

it('filters on the server, so page one is not all that gets searched', () => {
  expect(toApiParams(parseListing({ q: ' arz ', free: '1', open: '1' }), 2)).toMatchObject({
    page: 2,
    search: 'arz',
    maxDeliveryFee: 0,
    isOpen: true,
    sortBy: 'rating',
  })
})
