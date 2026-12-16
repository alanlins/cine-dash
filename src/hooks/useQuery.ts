import { useCallback, useEffect, useRef, useState } from 'react'
import { isAbortError } from '@/lib/api'

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'An error occurred'
}

/** Keeps the latest callback without making it an effect dependency. */
function useLatest<T>(value: T) {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  })
  return ref
}

interface QueryState<T> {
  key: string | null
  data: T | null
  error: string | null
  loading: boolean
}

/**
 * Runs `fetcher` whenever `key` changes and aborts the previous request, so a slow
 * old response can never overwrite a newer one. `key = null` skips fetching.
 */
export function useQuery<T>(key: string | null, fetcher: (signal: AbortSignal) => Promise<T>) {
  const fetcherRef = useLatest(fetcher)
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<QueryState<T>>({ key, data: null, error: null, loading: key !== null })

  // Reset during render on key change (no stale data flash between renders).
  if (state.key !== key) {
    setState({ key, data: null, error: null, loading: key !== null })
  }

  useEffect(() => {
    if (key === null) return
    const controller = new AbortController()
    setState((s) => (s.key === key ? { ...s, loading: true, error: null } : s))
    fetcherRef.current(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return
        setState((s) => (s.key === key ? { key, data, error: null, loading: false } : s))
      },
      (err: unknown) => {
        if (controller.signal.aborted || isAbortError(err)) return
        setState((s) => (s.key === key ? { ...s, error: errorMessage(err), loading: false } : s))
      },
    )
    return () => controller.abort()
  }, [key, attempt, fetcherRef])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])
  const current = state.key === key ? state : { key, data: null, error: null, loading: key !== null }
  return { data: current.data, error: current.error, loading: current.loading, retry }
}

export interface Page<T> {
  results: T[]
  total_pages: number
  total_results: number
}

interface PagedState<T> {
  key: string | null
  items: T[]
  page: number
  totalPages: number
  totalResults: number
  loading: boolean
  error: string | null
}

const emptyPaged = <T>(key: string | null): PagedState<T> => ({
  key,
  items: [],
  page: 0,
  totalPages: 0,
  totalResults: 0,
  loading: key !== null,
  error: null,
})

/**
 * Paged list with "load more": page 1 on every key change, later pages appended
 * (deduplicated by id, since TMDB pages can shift while you read them).
 */
export function usePagedQuery<T extends { id: number }>(
  key: string | null,
  fetchPage: (page: number, signal: AbortSignal) => Promise<Page<T>>,
  maxPage: number = 500,
) {
  const fetchRef = useLatest(fetchPage)
  const [request, setRequest] = useState({ key, page: 1, attempt: 0 })
  const [state, setState] = useState<PagedState<T>>(() => emptyPaged<T>(key))

  if (request.key !== key) setRequest({ key, page: 1, attempt: 0 })
  if (state.key !== key) setState(emptyPaged<T>(key))

  useEffect(() => {
    const { key: reqKey, page } = request
    if (reqKey === null) return
    const controller = new AbortController()
    setState((s) => (s.key === reqKey ? { ...s, loading: true, error: null } : s))
    fetchRef.current(page, controller.signal).then(
      (res) => {
        if (controller.signal.aborted) return
        setState((s) => {
          if (s.key !== reqKey) return s
          const seen = new Set(page === 1 ? [] : s.items.map((i) => i.id))
          const fresh = res.results.filter((i) => !seen.has(i.id))
          return {
            ...s,
            items: page === 1 ? fresh : [...s.items, ...fresh],
            page,
            totalPages: res.total_pages,
            totalResults: res.total_results,
            loading: false,
            error: null,
          }
        })
      },
      (err: unknown) => {
        if (controller.signal.aborted || isAbortError(err)) return
        setState((s) => (s.key === reqKey ? { ...s, loading: false, error: errorMessage(err) } : s))
      },
    )
    return () => controller.abort()
  }, [request, fetchRef])

  const current = state.key === key ? state : emptyPaged<T>(key)
  const hasMore = current.page > 0 && current.page < Math.min(current.totalPages, maxPage)

  const loadMore = useCallback(() => {
    setRequest((r) => (r.key === key ? { ...r, page: current.page + 1 } : r))
  }, [key, current.page])

  const retry = useCallback(() => {
    setRequest((r) => ({ ...r, attempt: r.attempt + 1 }))
  }, [])

  return {
    items: current.items,
    totalResults: current.totalResults,
    loading: current.loading,
    initialLoading: current.loading && current.items.length === 0,
    error: current.error,
    hasMore: hasMore && !current.loading,
    loadMore,
    retry,
  }
}
