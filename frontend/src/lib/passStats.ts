import { t } from '@/i18n'

import { formatElapsed, formatNumber, formatPercent } from './format'

/** Resolution counters the sync engine attaches to a playlist or target summary. */
export interface ResolutionStats {
  tracks?: number
  already_synced?: number
  to_resolve?: number
  source_id?: number
  link?: number
  manual?: number
  isrc?: number
  cache?: number
  cache_miss?: number
  search?: number
  search_miss?: number
  original?: number
  seconds?: number
}

function readStats(value: unknown): ResolutionStats | null {
  return value && typeof value === 'object' ? (value as ResolutionStats) : null
}

/** The stats object of a summary event, if the engine attached one. */
export function eventStats(data: Record<string, unknown> | null | undefined): ResolutionStats | null {
  return readStats(data?.stats)
}

/** Stats summed over every target of a finished pass. */
export function passStats(data: Record<string, unknown> | null | undefined): ResolutionStats | null {
  const targets = data?.per_target
  if (!Array.isArray(targets)) return null
  const total: Record<string, number> = {}
  for (const target of targets) {
    for (const [key, value] of Object.entries(readStats((target as Record<string, unknown>)?.stats) ?? {})) {
      if (typeof value === 'number') total[key] = (total[key] ?? 0) + value
    }
  }
  return Object.keys(total).length ? total : null
}

/** Short fragments for the "stats for nerds" line; empty parts are left out. */
export function statsParts(stats: ResolutionStats): string[] {
  const hits = (stats.cache ?? 0) + (stats.cache_miss ?? 0)
  const searched = (stats.search ?? 0) + (stats.search_miss ?? 0)
  const direct = (stats.already_synced ?? 0) + (stats.source_id ?? 0) + (stats.link ?? 0)
    + (stats.manual ?? 0) + (stats.isrc ?? 0)
  const parts: string[] = []
  if (hits + searched > 0) {
    parts.push(t('Cache hit {{ratio}} ({{hits, number}} of {{total, number}})', {
      ratio: formatPercent(hits / (hits + searched)), hits, total: hits + searched,
    }))
  }
  if (direct > 0) parts.push(t('{{count, number}} mapped one-to-one', { count: direct }))
  if (searched > 0) parts.push(t('{{count, number}} searched', { count: searched }))
  if (stats.isrc) parts.push(t('{{count, number}} by ISRC', { count: stats.isrc }))
  if (stats.original) parts.push(t('{{count, number}} original songs', { count: stats.original }))
  const misses = (stats.cache_miss ?? 0) + (stats.search_miss ?? 0)
  if (misses > 0) parts.push(t('{{count, number}} not found', { count: misses }))
  if (stats.seconds) parts.push(formatElapsed(stats.seconds))
  return parts
}

interface PassTarget { added?: number; removed?: number; missing?: number; held?: number }

/** The one-line outcome shown under "pass finished". */
export function passOutcome(data: Record<string, unknown> | null | undefined): string | null {
  const targets = data?.per_target
  if (!Array.isArray(targets) || !data) return null
  const sum = (key: keyof PassTarget) => (targets as PassTarget[]).reduce((n, target) => n + (target[key] ?? 0), 0)
  const parts = [`+${formatNumber(sum('added'))}  −${formatNumber(sum('removed'))}`]
  if (sum('missing')) parts.push(t('{{count, number}} missing', { count: sum('missing') }))
  if (sum('held')) parts.push(t('{{count, number}} held', { count: sum('held') }))
  parts.push(t('{{count, number}} service', { count: targets.length, defaultValue_one: '{{count, number}} service', defaultValue_other: '{{count, number}} services' }))
  const seconds = Number(data.duration_s)
  if (seconds > 0) parts.push(formatElapsed(seconds))
  return parts.join(' · ')
}
