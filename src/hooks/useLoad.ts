import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '@/utils/api'

type State<T> = { key: string } & ({ status: 'ready'; data: T } | { status: 'error'; message: string; error: unknown })

/**
 * Loads data for `key`, ignoring answers that arrive after the key changed.
 * Pass `null` to wait (e.g. until the router is ready).
 *
 * `retry` starts over with a loading state. `refresh` reloads quietly: what is on
 * screen stays until the new answer arrives, and stays if the reload fails.
 */
export function useLoad<T>(key: string | null, load: () => Promise<T>) {
  const [state, setState] = useState<State<T> | null>(null)
  const [attempt, setAttempt] = useState(0)
  const loader = useRef(load)
  const currentKey = useRef(key)
  // Only the most recently started request may write.
  const latest = useRef(0)
  /** The last quiet reload failed, so what is on screen may be out of date. */
  const [stale, setStale] = useState(false)

  useEffect(() => {
    loader.current = load
    currentKey.current = key
  })

  useEffect(() => {
    if (key === null) return
    const requests = latest
    const id = ++requests.current
    loader.current().then(
      data => id === latest.current && setState({ key, status: 'ready', data }),
      error => id === latest.current && setState({ key, status: 'error', message: errorMessage(error), error })
    )
    return () => {
      requests.current++
    }
  }, [key, attempt])

  const retry = useCallback(() => {
    setState(null)
    setAttempt(n => n + 1)
  }, [])

  const refresh = useCallback(async () => {
    const forKey = currentKey.current
    if (forKey === null) return
    const id = ++latest.current
    try {
      const data = await loader.current()
      if (id !== latest.current) return
      setState({ key: forKey, status: 'ready', data })
      setStale(false)
    } catch {
      // Keep the last good answer; the next refresh will try again.
      if (id === latest.current) setStale(true)
    }
  }, [])

  /** Changes the loaded data in place, e.g. to append a page. Supersedes any reload in flight. */
  const update = useCallback((change: (data: T) => T) => {
    latest.current++
    setState(state => (state?.status === 'ready' ? { ...state, data: change(state.data) } : state))
  }, [])

  const current = state && state.key === key ? state : ({ status: 'loading' } as const)
  return { ...current, stale, retry, refresh, update }
}
