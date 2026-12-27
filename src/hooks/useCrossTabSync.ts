import { useEffect } from 'react'
import { HINT_KEY, useAuthStore } from '@/store/authStore'
import { CART_STORAGE_KEY, useCartStore } from '@/store/cartStore'

/** Keeps the cart and the session the same in every open tab. */
export function useCrossTabSync() {
  useEffect(() => {
    const onStorage = ({ key }: StorageEvent) => {
      // A `null` key means storage was cleared, which affects both.
      if (key === null || key === CART_STORAGE_KEY) void useCartStore.persist.rehydrate()
      if (key === null || key === HINT_KEY) void useAuthStore.getState().init()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
}
