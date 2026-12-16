import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePagedQuery, useQuery } from './useQuery'

function deferred<T>() {
  let resolve!: (v: T) => void
  const promise = new Promise<T>((r) => (resolve = r))
  return { promise, resolve }
}

describe('useQuery', () => {
  it('never lets a slow old response overwrite a newer one', async () => {
    const slow = deferred<string>()
    const fast = deferred<string>()
    const responses: Record<string, Promise<string>> = { a: slow.promise, b: fast.promise }

    const { result, rerender } = renderHook(({ k }) => useQuery(k, () => responses[k]), {
      initialProps: { k: 'a' },
    })
    rerender({ k: 'b' })
    await act(async () => fast.resolve('B'))
    await act(async () => slow.resolve('A'))
    expect(result.current.data).toBe('B')
  })

  it('skips fetching when the key is null', () => {
    const { result } = renderHook(() => useQuery<string>(null, () => Promise.resolve('x')))
    expect(result.current.loading).toBe(false)
    expect(result.current.data).toBeNull()
  })

  it('exposes errors and retries', async () => {
    let calls = 0
    const { result } = renderHook(() =>
      useQuery('k', () => (++calls === 1 ? Promise.reject(new Error('boom')) : Promise.resolve('ok'))),
    )
    await waitFor(() => expect(result.current.error).toBe('boom'))
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.data).toBe('ok'))
  })
})

describe('usePagedQuery', () => {
  const page = (n: number, ids: number[], totalPages = 3) =>
    Promise.resolve({ results: ids.map((id) => ({ id, n })), total_pages: totalPages, total_results: 60 })

  it('appends pages without duplicates and resets on key change', async () => {
    const fetchPage = (p: number) => page(p, p === 1 ? [1, 2] : [2, 3])
    const { result, rerender } = renderHook(({ k }) => usePagedQuery(k, fetchPage), { initialProps: { k: 'x' } })

    await waitFor(() => expect(result.current.items.map((i) => i.id)).toEqual([1, 2]))
    expect(result.current.hasMore).toBe(true)

    act(() => result.current.loadMore())
    await waitFor(() => expect(result.current.items.map((i) => i.id)).toEqual([1, 2, 3]))

    rerender({ k: 'y' })
    expect(result.current.items).toEqual([])
    await waitFor(() => expect(result.current.items.map((i) => i.id)).toEqual([1, 2]))
  })

  it('stops at the last page', async () => {
    const { result } = renderHook(() => usePagedQuery('k', (p) => page(p, [p], 1)))
    await waitFor(() => expect(result.current.items).toHaveLength(1))
    expect(result.current.hasMore).toBe(false)
  })
})
