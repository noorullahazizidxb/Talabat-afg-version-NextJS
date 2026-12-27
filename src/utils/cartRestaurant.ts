import type { CartRestaurant } from '@/store/cartStore'
import type { ApiRestaurant } from './schemas'

/** What the cart keeps about a restaurant. */
export const toCartRestaurant = (r: ApiRestaurant): CartRestaurant => ({
  id: r.id,
  name: r.name,
  slug: r.slug,
  deliveryFee: r.deliveryFee,
  freeDeliveryThreshold: r.freeDeliveryThreshold,
  minOrderAmount: r.minOrderAmount,
  isOpen: r.isOpen,
  acceptsCash: r.acceptsCash,
})
