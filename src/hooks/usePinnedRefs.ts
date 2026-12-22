import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'allergy-pinned-refs-v1'

export function usePinnedRefs() {
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as string[]) : ['class-01']
    } catch {
      return ['class-01']
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pinnedIds))
    } catch {
      // ignore storage errors
    }
  }, [pinnedIds])

  const togglePin = useCallback((id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }, [])

  const isPinned = useCallback(
    (id: string) => pinnedIds.includes(id),
    [pinnedIds]
  )

  return { pinnedIds, togglePin, isPinned }
}
