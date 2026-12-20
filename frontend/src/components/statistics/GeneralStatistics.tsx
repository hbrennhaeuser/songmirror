import { t, useTranslation } from '@/i18n'
import { formatDateTime, formatFileSize, formatNumber, formatPercent } from '@/lib/format'
import type { AppStatistics } from '@/types'

import { Figure, FigureGrid } from './Figure'

function statusLabel(status: string | null): string {
  if (status === 'finished') return t('Finished')
  if (status === 'issues') return t('Finished with issues')
  if (status === 'failed') return t('Failed')
  if (status === 'paused') return t('Paused')
  if (status === 'stopped') return t('Stopped')
  return '–'
}

const share = (part: number, whole: number) => (whole > 0 ? formatPercent(part / whole) : '–')

/** App-wide numbers: what SongMirror knows, how its syncs have gone, and how
 * well the services' track matches hold up. */
export function GeneralStatistics({ general }: { general: AppStatistics['general'] }) {
  useTranslation()
  const { library, runs, syncs, cache, coverage } = general
  const clean = runs.by_status.finished ?? 0
  return (
    <div className="flex flex-col gap-6">
      <FigureGrid heading={t('Library')}>
        <Figure label={t('Songs known')} value={formatNumber(library.songs)}
          hint={t('Distinct songs SongMirror has read from your services.')} />
        <Figure label={t('With ISRC')} value={share(library.with_isrc, library.songs)}
          hint={t('Songs with a recording code, which match exactly across services.')} />
        <Figure label={t('Services')} value={formatNumber(library.services)} />
        {general.accounts !== null && <Figure label={t('Accounts')} value={formatNumber(general.accounts)} />}
      </FigureGrid>

      <FigureGrid heading={t('Syncs')}>
        <Figure label={t('Syncs')} value={t('{{enabled, number}} of {{total, number}} on', { enabled: syncs.enabled, total: syncs.total })} />
        <Figure label={t('Passes')} value={formatNumber(runs.total)}
          hint={t('Passes kept in the activity history.')} />
        <Figure label={t('Last 7 days')} value={formatNumber(runs.last_7_days)} />
        <Figure label={t('Clean passes')} value={share(clean, runs.total)}
          hint={t('Passes that finished without issues.')} />
        <Figure label={t('Last pass')} value={runs.last_at ? formatDateTime(runs.last_at * 1000) : '–'}
          hint={statusLabel(runs.last_status)} />
      </FigureGrid>

      <FigureGrid heading={t('Matching')}>
        <Figure label={t('Cached tracks')} value={formatNumber(cache.total)} />
        <Figure label={t('Match rate')} value={cache.match_rate === null ? '–' : formatPercent(cache.match_rate)}
          hint={t('Share of cached tracks that resolved to a track on their service.')} />
        <Figure label={t('Set by hand')} value={formatNumber(cache.manual)} />
        <Figure label={t('ISRC lookups')} value={formatNumber(cache.isrc)}
          hint={t('Exact lookups by recording code, kept per service.')} />
        <Figure label={t('Cache size')} value={formatFileSize(cache.size_bytes)} />
      </FigureGrid>

      <FigureGrid heading={t('Overlap')}>
        <Figure label={t('Tracks matched anywhere')} value={formatNumber(coverage.tracks)} />
        <Figure label={t('On 2+ services')} value={formatNumber(coverage.shared)}
          hint={t('Tracks other services can reuse instead of searching again.')} />
        <Figure label={t('On every service')} value={formatNumber(coverage.everywhere)} />
        <Figure label={t('On one service only')} value={formatNumber(coverage.single)} />
      </FigureGrid>
    </div>
  )
}
