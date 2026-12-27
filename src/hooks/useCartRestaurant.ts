import { useEffect, useState } from 'react'
import { useCartStore } from '@/store/cartStore'
import { api, ApiError, isApiConfigured } from '@/utils/api'
import { toCartRestaurant } from '@/utils/cartRestaurant'
import { orderBlockReason } from '@/utils/restaurantRules'
import { restaurantSchema } from '@/utils/schemas'

/**
 * The cart is a saved snapshot, so while it is on screen this re-reads its
 * restaurant and says why it can't take the order, if it can't.
 */
export function useCartRestaurant(active: boolean) {
  const restaurant = useCartStore(state => state.restaurant)
  const setRestaurant = useCartStore(state => state.setRestaurant)
  const [goneId, setGoneId] = useState<string | null>(null)
  const id = restaurant?.id
  const slug = restaurant?.slug

  useEffect(() => {
    if (!active || !slug || !isApiConfigured) return
    let stale = false
    api.get(`/restaurants/${encodeURIComponent(slug)}`, { schema: restaurantSchema }).then(
      fresh => {
        if (stale) return
        setGoneId(null)
        setRestaurant(toCartRestaurant(fresh))
      },
      error => {
        // Anything but "not found" leaves the snapshot; the quote will still check.
        if (!stale && error instanceof ApiError && error.status === 404) setGoneId(id ?? null)
      }
    )
    return () => {
      stale = true
    }
  }, [active, id, slug, setRestaurant])

  return goneId !== null && goneId === id ? 'This restaurant is no longer taking orders.' : orderBlockReason(restaurant)
}
