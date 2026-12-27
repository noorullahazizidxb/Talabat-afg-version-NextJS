import { useCallback, useEffect, useRef, useState } from 'react'
import { useLoad } from './useLoad'
import { errorMessage } from '@/utils/api'

interface Page<T> {
  data: T[]
  meta: { total: number; totalPages: number }
}

/**
 * A "Load more" list. It holds pages 1..n as one answer, so a refresh keeps every
 * page the person has opened. Items that moved between pages are shown once.
 */
export function usePaged<T extends { id: string }>(
  key: string | null,
  fetchPage: (page: number) => Promise<Page<T>>,
  initialPages = 1
) {
  // Tied to the list it happened on, so it doesn't show under a different one.
  const [more, setMore] = useState<{ key: string | null; busy: boolean; error: string | null }>({ key, busy: false, error: null })
  const fetcher = useRef(fetchPage)
  const count = useRef(initialPages)
  const countKey = useRef(key)

  // Declared before `useLoad` so a new key starts from the right page count.
  useEffect(() => {
    fetcher.current = fetchPage
    if (countKey.current !== key) {
      countKey.current = key
      count.current = initialPages
    }
  })

  const list = useLoad(key, () =>
    Promise.all(Array.from({ length: count.current }, (_, i) => fetcher.current(i + 1)))
  )
  const { update } = list
  const loadedPages = list.status === 'ready' ? list.data.length : 0

  const loadMore = useCallback(async () => {
    const forKey = countKey.current
    setMore({ key: forKey, busy: true, error: null })
    try {
      const page = await fetcher.current(loadedPages + 1)
      // The filters may have changed while this page was on its way.
      if (forKey === countKey.current) {
        count.current = loadedPages + 1
        update(pages => [...pages, page])
      }
      setMore({ key: forKey, busy: false, error: null })
    } catch (error) {
      setMore({ key: forKey, busy: false, error: errorMessage(error) })
    }
  }, [loadedPages, update])

  if (list.status !== 'ready') return { ...list, loadMore }

  const items = new Map<string, T>()
  list.data.forEach(page => page.data.forEach(item => items.set(item.id, item)))
  const { total, totalPages } = list.data[list.data.length - 1].meta

  return {
    status: 'ready' as const,
    items: [...items.values()],
    total,
    hasMore: loadedPages < totalPages,
    pages: loadedPages,
    loadMore,
    loadingMore: more.key === key && more.busy,
    moreError: more.key === key ? more.error : null,
    stale: list.stale,
    retry: list.retry,
    refresh: list.refresh,
  }
}
