import { t, useTranslation } from '@/i18n'
import { useResolveCacheStats } from '@/hooks/useResolveCache'
import { cn } from '@/lib/cn'
import { serviceLogoId, tagText } from '@/lib/constants'
import { formatDateTime, formatFileSize, formatNumber, formatPercent } from '@/lib/format'
import type { ResolveCacheKind, ResolveCacheProviderStats } from '@/types'

import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { ServiceLogo } from '../ui/ServiceLogo'
import { LoadingStatus, Skeleton } from '../ui/Skeleton'

/** Below this share of matched tracks a provider is flagged for attention. */
const LOW_MATCH_RATE = 0.8

function Figure({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5" title={hint}>
      <span className="text-xs font-semibold text-text-3">{label}</span>
      <span className="font-mono text-lg font-semibold tabular-nums text-text">{value}</span>
    </div>
  )
}

function Bar({ parts }: { parts: { key: string; share: number; className: string }[] }) {
  return (
    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-inset" aria-hidden="true">
      {parts.map((part) => <span key={part.key} className={part.className} style={{ width: `${part.share * 100}%` }} />)}
    </div>
  )
}

function ProviderRow({ row, onOpen }: { row: ResolveCacheProviderStats; onOpen: (provider: string, kind: ResolveCacheKind) => void }) {
  const provider = row.provider ?? row.id
  const logoId = serviceLogoId(provider)
  const low = row.match_rate !== null && row.match_rate < LOW_MATCH_RATE
  const share = (count: number) => (row.total ? count / row.total : 0)
  return (
    <li className="flex flex-col gap-2 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {logoId && <ServiceLogo service={logoId} className={cn('size-4', tagText(provider))} />}
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text">{row.name}</span>
        <span className={cn('font-mono text-sm font-semibold tabular-nums', low ? 'text-warning' : 'text-text')}>
          {row.match_rate === null ? '–' : formatPercent(row.match_rate)}
        </span>
      </div>
      <Bar parts={[
        { key: 'matched', share: share(row.matched - row.manual), className: 'bg-text-3' },
        { key: 'manual', share: share(row.manual), className: 'bg-accent' },
        { key: 'unmatched', share: share(row.unmatched), className: low ? 'bg-warning' : 'bg-border-strong' },
      ]} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-text-3">
        <span>{t('{{count, number}} cached', { count: row.total })}</span>
        <span>{t('{{count, number}} by hand', { count: row.manual })}</span>
        <span>{t('{{count, number}} ISRC', { count: row.isrc })}</span>
        <span>{formatFileSize(row.size_bytes)}</span>
        {row.modified !== null && <span>{formatDateTime(row.modified * 1000)}</span>}
        {row.unmatched > 0 && (
          <Button size="sm" variant="ghost" onClick={() => onOpen(row.id, 'unmatched')}>
            {t('Review {{count, number}} with no match', { count: row.unmatched })}
          </Button>
        )}
        {row.invalid > 0 && (
          <Button size="sm" variant="ghost" className="text-warning" onClick={() => onOpen(row.id, 'manual')}>
            {t('{{count, number}} hand-set ids need a look', { count: row.invalid })}
          </Button>
        )}
      </div>
    </li>
  )
}

/** Cache-wide view of how well each service resolves tracks and how much the
 * services overlap. Counts come from the saved resolve caches. */
export function CacheStatistics({ onOpen }: { onOpen: (provider: string, kind: ResolveCacheKind) => void }) {
  useTranslation()
  const { stats, error } = useResolveCacheStats(true)

  if (error) return <p className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>
  if (!stats) {
    return (
      <LoadingStatus label={t('Loading statistics…')}>
        <Skeleton className="h-40 w-full" />
      </LoadingStatus>
    )
  }
  if (stats.providers.length === 0) {
    return <EmptyState title={t('Nothing cached yet')} />
  }

  const { totals, coverage } = stats
  const byWeakest = [...stats.providers].sort((a, b) => (a.match_rate ?? 1) - (b.match_rate ?? 1))

  return (
    <Card className="flex flex-col gap-5 p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        <Figure label={t('Cached tracks')} value={formatNumber(totals.total)} />
        <Figure label={t('Match rate')} value={totals.match_rate === null ? '–' : formatPercent(totals.match_rate)}
          hint={t('Share of cached tracks that resolved to a track on their service.')} />
        <Figure label={t('ISRC lookups')} value={formatNumber(totals.isrc)}
          hint={t('Exact lookups by recording code, kept per service.')} />
        <Figure label={t('Cache size')} value={formatFileSize(totals.size_bytes)} />
      </div>

      {stats.providers.length > 1 && (
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-4 sm:grid-cols-4">
          <Figure label={t('Tracks matched anywhere')} value={formatNumber(coverage.tracks)} />
          <Figure label={t('On 2+ services')} value={formatNumber(coverage.shared)}
            hint={t('Tracks other services can reuse instead of searching again.')} />
          <Figure label={t('On every service')} value={formatNumber(coverage.everywhere)} />
          <Figure label={t('On one service only')} value={formatNumber(coverage.single)} />
        </div>
      )}

      <ul className="flex flex-col divide-y divide-border border-t border-border" aria-label={t('Services')}>
        {byWeakest.map((row) => <ProviderRow key={row.id} row={row} onOpen={onOpen} />)}
      </ul>
    </Card>
  )
}
