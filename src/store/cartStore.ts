import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export const MAX_QUANTITY = 20
export const CART_STORAGE_KEY = 'talabat-cart-storage'

export interface CartAddon {
  id: string
  name: string
  price: number
}

export interface CartLine {
  /** Identifies an item plus its chosen add-ons. */
  key: string
  itemId: string
  name: string
  unitPrice: number
  quantity: number
  image?: string
  addons: CartAddon[]
}

export interface CartRestaurant {
  id: string
  name: string
  slug: string
  deliveryFee: number
  freeDeliveryThreshold?: number
  minOrderAmount: number
  isOpen?: boolean
  acceptsCash?: boolean
}

export type NewCartItem = Pick<CartLine, 'itemId' | 'name' | 'unitPrice' | 'image' | 'addons'>

interface CartState {
  restaurant: CartRestaurant | null
  lines: CartLine[]
  /** Returns `conflict` without changing anything if the cart belongs to another restaurant. */
  add: (restaurant: CartRestaurant, item: NewCartItem, quantity?: number) => 'added' | 'conflict'
  /** Empties the cart and starts again with this item. */
  replace: (restaurant: CartRestaurant, item: NewCartItem, quantity?: number) => void
  setQuantity: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
  /** Takes what was just ordered out of the cart, keeping anything added since. */
  removeOrdered: (ordered: Pick<CartLine, 'key' | 'quantity'>[]) => void
  /** Puts a cleared cart back, unless something new was added meanwhile. */
  restore: (snapshot: Pick<CartState, 'restaurant' | 'lines'>) => void
  /** Updates the saved copy of the cart's own restaurant (fees, hours, payment). */
  setRestaurant: (restaurant: CartRestaurant) => void
}

export const lineKey = (itemId: string, addons: CartAddon[]) =>
  [itemId, ...addons.map(addon => addon.id).sort()].join('|')

const toLine = (item: NewCartItem, quantity: number): CartLine => ({
  ...item,
  key: lineKey(item.itemId, item.addons),
  quantity: Math.min(Math.max(quantity, 1), MAX_QUANTITY),
})

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      restaurant: null,
      lines: [],

      add: (restaurant, item, quantity = 1) => {
        const { lines, restaurant: current } = get()
        if (lines.length > 0 && current?.id !== restaurant.id) return 'conflict'
        const line = toLine(item, quantity)
        set({
          restaurant,
          lines: lines.some(existing => existing.key === line.key)
            ? lines.map(existing =>
                existing.key === line.key
                  ? // The newer name and prices win: they are what the menu is showing.
                    { ...line, quantity: Math.min(existing.quantity + line.quantity, MAX_QUANTITY) }
                  : existing
              )
            : [...lines, line],
        })
        return 'added'
      },

      replace: (restaurant, item, quantity = 1) => set({ restaurant, lines: [toLine(item, quantity)] }),

      setQuantity: (key, quantity) => {
        if (quantity <= 0) return get().remove(key)
        set(state => ({
          lines: state.lines.map(line =>
            line.key === key ? { ...line, quantity: Math.min(quantity, MAX_QUANTITY) } : line
          ),
        }))
      },

      remove: key =>
        set(state => {
          const lines = state.lines.filter(line => line.key !== key)
          return { lines, restaurant: lines.length > 0 ? state.restaurant : null }
        }),

      clear: () => set({ restaurant: null, lines: [] }),

      removeOrdered: ordered =>
        set(state => {
          const taken = new Map(ordered.map(line => [line.key, line.quantity]))
          const lines = state.lines
            .map(line => ({ ...line, quantity: line.quantity - (taken.get(line.key) ?? 0) }))
            .filter(line => line.quantity > 0)
          return { lines, restaurant: lines.length > 0 ? state.restaurant : null }
        }),

      restore: ({ restaurant, lines }) => {
        if (get().lines.length === 0) set({ restaurant, lines })
      },

      setRestaurant: restaurant => {
        if (get().restaurant?.id === restaurant.id) set({ restaurant })
      },
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
      // Version 0 carts stored no restaurant fees or add-on ids, so they can't be priced correctly.
      migrate: (state, version) => (version === 1 ? (state as CartState) : ({ restaurant: null, lines: [] } as never)),
      partialize: ({ restaurant, lines }) => ({ restaurant, lines }),
    }
  )
)

export const selectItemCount = (state: Pick<CartState, 'lines'>) =>
  state.lines.reduce((total, line) => total + line.quantity, 0)
