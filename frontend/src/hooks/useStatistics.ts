import { useEffect, useState } from 'react'

import { api, errorMessage } from '../api'
import type { AppStatistics } from '../types'

/** App-wide statistics, loaded once when the page opens. */
export function useStatistics() {
  const [stats, setStats] = useState<AppStatistics | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api
      .getStatistics()
      .then((result) => {
        if (cancelled) return
        setStats(result)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err))
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { stats, error }
}
