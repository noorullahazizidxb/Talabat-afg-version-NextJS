import { useEffect, useRef } from 'react'

export const LIVE_INTERVAL_MS = 20_000

/** Calls `refresh` every 20 s while `active` and the tab is visible, and when the tab comes back. */
export function useLiveRefresh(active: boolean, refresh: () => void) {
  const callback = useRef(refresh)
  useEffect(() => {
    callback.current = refresh
  })

  useEffect(() => {
    if (!active) return
    const tick = () => {
      if (document.visibilityState === 'visible') callback.current()
    }
    const timer = window.setInterval(tick, LIVE_INTERVAL_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [active])
}
