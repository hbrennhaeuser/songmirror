import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'songmirror-stats-for-nerds'
const listeners = new Set<() => void>()
let enabled = false
let initialized = false

function snapshot() {
  if (!initialized) {
    initialized = true
    try {
      enabled = window.localStorage.getItem(STORAGE_KEY) === 'on'
    } catch {
      // The preference stays usable in memory when storage is unavailable.
    }
  }
  return enabled
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function setEnabled(next: boolean) {
  enabled = next
  initialized = true
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
  } catch {
    // The current session still updates if saving the preference fails.
  }
  listeners.forEach((listener) => listener())
}

/** Device preference: show resolution detail (cache hits, searches, timing)
 * under sync activity lines. */
export function useStatsForNerds(): [boolean, (next: boolean) => void] {
  return [useSyncExternalStore(subscribe, snapshot), setEnabled]
}
