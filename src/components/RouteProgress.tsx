import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'

/** Quick page changes show nothing; slower ones get a bar at the top. */
const SHOW_AFTER_MS = 150

export default function RouteProgress() {
  const { events } = useRouter()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let timer: number | undefined
    const start = (_url: string, { shallow }: { shallow: boolean }) => {
      window.clearTimeout(timer)
      if (!shallow) timer = window.setTimeout(() => setBusy(true), SHOW_AFTER_MS)
    }
    const stop = () => {
      window.clearTimeout(timer)
      setBusy(false)
    }
    events.on('routeChangeStart', start)
    events.on('routeChangeComplete', stop)
    events.on('routeChangeError', stop)
    return () => {
      window.clearTimeout(timer)
      events.off('routeChangeStart', start)
      events.off('routeChangeComplete', stop)
      events.off('routeChangeError', stop)
    }
  }, [events])

  if (!busy) return null
  return (
    <div role="progressbar" aria-label="Loading page" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-1 overflow-hidden">
      <div className="route-progress h-full w-full origin-left bg-orange-500" />
    </div>
  )
}
