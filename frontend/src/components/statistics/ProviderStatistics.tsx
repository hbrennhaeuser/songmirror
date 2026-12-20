import { useState } from 'react'
import { Link } from 'react-router-dom'

import { t, useTranslation } from '@/i18n'
import { cn } from '@/lib/cn'
import { serviceLogoId, tagText } from '@/lib/constants'
import { formatDateTime, formatFileSize, formatNumber, formatPercent } from '@/lib/format'
import type { ProviderStatistics as ProviderRow } from '@/types'

import { ServiceLogo } from '../ui/ServiceLogo'
import { Figure } from './Figure'

/** Below this share of matched tracks a service is flagged for attention. */
const LOW_MATCH_RATE = 0.8

function ProviderTab({ row, active, onSelect }: { row: ProviderRow; active: boolean; onSelect: () => void }) {
  const provider = row.provider ?? row.id
  const logoId = serviceLogoId(provider)
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-2 rounded-card border px-3 py-2 text-start transition-colors duration-fast',
        active
          ? 'border-accent bg-accent-soft text-text shadow-[inset_0_-2px_0_var(--color-accent)]'
          : 'border-border bg-surface text-text-3 hover:bg-surface-2 hover:text-text-2',
      )}
    >
      {logoId && <ServiceLogo service={logoId} className={`size-4 ${tagText(provider)}`} />}
      <span className={cn('text-sm', active ? 'font-bold' : 'font-semibold')}>{row.name}</span>
    </button>
  )
}

function LegendItem({ swatch, label, count }: { swatch: string; label: string; count: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('size-2 shrink-0 rounded-full', swatch)} aria-hidden="true" />
      {label}
      <span className="tabular-nums text-text">{formatNumber(count)}</span>
    </span>
  )
}

/** How the cached tracks of one service split into matched, set by hand and no
 * match. The percentage is the matched share (hand-set mappings count). */
function MatchBar({ row }: { row: ProviderRow }) {
  const low = row.match_rate !== null && row.match_rate < LOW_MATCH_RATE
  const byHand = Math.min(row.manual, row.matched)
  const automatic = row.matched - byHand
  const share = (count: number) => (row.total ? `${(count / row.total) * 100}%` : '0%')
  const noMatch = low ? 'bg-warning' : 'bg-border-strong'
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-2">
        <span className={cn('font-mono text-2xl font-semibold tabular-nums', low ? 'text-warning' : 'text-text')}>
          {row.match_rate === null ? '–' : formatPercent(row.match_rate)}
        </span>
        <span className="text-sm text-text-3">{t('of cached tracks matched')}</span>
      </div>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-inset" role="img"
        aria-label={t('{{matched, number}} of {{total, number}} cached tracks matched', { matched: row.matched, total: row.total })}>
        <span className="bg-text-3" style={{ width: share(automatic) }} />
        <span className="bg-accent" style={{ width: share(byHand) }} />
        <span className={noMatch} style={{ width: share(row.unmatched) }} />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-3">
        <LegendItem swatch="bg-text-3" label={t('Matched')} count={automatic} />
        <LegendItem swatch="bg-accent" label={t('Set by hand')} count={byHand} />
        <LegendItem swatch={noMatch} label={t('No match')} count={row.unmatched} />
      </div>
    </div>
  )
}

function ProviderDetail({ row }: { row: ProviderRow }) {
  const mappings = (kind: string) => `/mappings?provider=${encodeURIComponent(row.id)}&kind=${kind}`
  const { library } = row
  return (
    <div className="flex flex-col gap-5">
      <MatchBar row={row} />
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
        {library && <Figure label={t('Songs known')} value={formatNumber(library.songs)} />}
        {library && library.songs > 0 && (
          <Figure label={t('With ISRC')} value={formatPercent(library.with_isrc / library.songs)}
            hint={t('Songs with a recording code, which match exactly across services.')} />
        )}
        <Figure label={t('Cached tracks')} value={formatNumber(row.total)} />
        <Figure label={t('Original songs')} value={formatNumber(row.original)}
          hint={t('Unmatched uploads mapped to the plain original song.')} />
        <Figure label={t('ISRC lookups')} value={formatNumber(row.isrc)}
          hint={t('Exact lookups by recording code, kept per service.')} />
        <Figure label={t('Cache size')} value={formatFileSize(row.size_bytes)} />
        {row.modified !== null && <Figure label={t('Cache updated')} value={formatDateTime(row.modified * 1000)} />}
        {library?.last_seen && <Figure label={t('Last seen')} value={formatDateTime(library.last_seen)} />}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold">
        {row.unmatched > 0 && (
          <Link className="text-accent hover:text-accent-hover" to={mappings('unmatched')}>
            {t('Review {{count, number}} with no match', { count: row.unmatched })}
          </Link>
        )}
        {row.invalid > 0 && (
          <Link className="text-warning" to={mappings('manual')}>
            {t('{{count, number}} hand-set ids need a look', { count: row.invalid })}
          </Link>
        )}
      </div>
    </div>
  )
}

/** One service at a time: pick it, read its match quality and library numbers. */
export function ProviderStatistics({ providers }: { providers: ProviderRow[] }) {
  useTranslation()
  const [selected, setSelected] = useState(providers[0]?.id ?? '')
  const row = providers.find((item) => item.id === selected) ?? providers[0]
  if (!row) return null
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {providers.map((item) => (
          <ProviderTab key={item.id} row={item} active={item.id === row.id} onSelect={() => setSelected(item.id)} />
        ))}
      </div>
      <ProviderDetail row={row} />
    </div>
  )
}
