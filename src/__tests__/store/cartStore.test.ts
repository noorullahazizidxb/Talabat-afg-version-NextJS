import { MAX_QUANTITY, selectItemCount, useCartStore, type CartRestaurant, type NewCartItem } from '@/store/cartStore'
import { cartSubtotal } from '@/utils/pricing'

const shop = (id: string): CartRestaurant => ({ id, name: id, slug: id, deliveryFee: 5, minOrderAmount: 0 })
const item = (itemId: string, addonIds: string[] = []): NewCartItem => ({
  itemId,
  name: itemId,
  unitPrice: 10,
  addons: addonIds.map(id => ({ id, name: id, price: 1 })),
})
const cart = () => useCartStore.getState()

beforeEach(() => cart().clear())

it('merges the same item and add-ons, whatever their order', () => {
  cart().add(shop('a'), item('burger', ['x', 'y']))
  cart().add(shop('a'), item('burger', ['y', 'x']))
  cart().add(shop('a'), item('burger'))
  expect(cart().lines.map(line => line.quantity)).toEqual([2, 1])
  expect(selectItemCount(cart())).toBe(3)
})

it('keeps totals current after later changes', () => {
  cart().add(shop('a'), item('burger'))
  cart().setQuantity(cart().lines[0].key, 4)
  expect(cartSubtotal(cart().lines)).toBe(40)
})

it('refuses a second restaurant until replaced', () => {
  cart().add(shop('a'), item('burger'))
  expect(cart().add(shop('b'), item('sushi'))).toBe('conflict')
  expect(cart().restaurant?.id).toBe('a')
  cart().replace(shop('b'), item('sushi'))
  expect(cart().lines.map(line => line.itemId)).toEqual(['sushi'])
})

it('caps quantity, removes at zero and forgets the restaurant when empty', () => {
  cart().add(shop('a'), item('burger'))
  const { key } = cart().lines[0]
  cart().setQuantity(key, 999)
  expect(cart().lines[0].quantity).toBe(MAX_QUANTITY)
  cart().setQuantity(key, 0)
  expect(cart().lines).toEqual([])
  expect(cart().restaurant).toBeNull()
})

it('restores a cleared cart, but never over something added since', () => {
  const restaurant = { id: 'r1', name: 'Arz', slug: 'arz', deliveryFee: 5, minOrderAmount: 10 }
  const line = { key: 'i1|a', itemId: 'i1', name: 'Wrap', unitPrice: 20, quantity: 2, addons: [{ id: 'a', name: 'Large', price: 4 }] }
  useCartStore.setState({ restaurant, lines: [line] })

  useCartStore.getState().clear()
  useCartStore.getState().restore({ restaurant, lines: [line] })
  expect(useCartStore.getState().lines).toEqual([line])

  useCartStore.getState().restore({ restaurant: null, lines: [] })
  expect(useCartStore.getState().lines).toEqual([line])
})

it('only refreshes the restaurant the cart belongs to', () => {
  const restaurant = { id: 'r1', name: 'Arz', slug: 'arz', deliveryFee: 5, minOrderAmount: 10 }
  useCartStore.setState({ restaurant, lines: [] })
  useCartStore.getState().setRestaurant({ ...restaurant, id: 'r2', isOpen: false })
  expect(useCartStore.getState().restaurant).toEqual(restaurant)
  useCartStore.getState().setRestaurant({ ...restaurant, isOpen: false })
  expect(useCartStore.getState().restaurant?.isOpen).toBe(false)
})

it('takes the newer price when an item is added again', () => {
  useCartStore.setState({ restaurant: null, lines: [] })
  cart().add(shop('a'), item('x'))
  cart().add(shop('a'), { ...item('x'), unitPrice: 25 })
  expect(cart().lines).toEqual([expect.objectContaining({ unitPrice: 25, quantity: 2 })])
})
