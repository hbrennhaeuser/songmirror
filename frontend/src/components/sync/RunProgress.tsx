import { t, useTranslation } from '@/i18n'
import { tagLabel } from '@/lib/constants'
import { cn } from '@/lib/cn'
import { stageText } from '@/lib/runProgress'
import type { SyncProgress } from '@/types'

import { Spinner } from '../ui/Spinner'

/** The live position of a running sync: a tinted, spinning panel with one line
 * per service (playlist n of m, its name, and the stage). It is a status, so it
 * looks like one rather than like descriptive text. Counts refresh with the
 * status poll, so they move in steps. */
export function RunProgress({ progress, className }: { progress: SyncProgress[]; className?: string }) {
  useTranslation()
  if (progress.length === 0) return null
  return (
    <div
      role="status"
      aria-live="off"
      aria-label={t('Running')}
      className={cn('flex items-start gap-2.5 rounded-control bg-accent-soft px-3 py-2 text-accent', className)}
    >
      <Spinner className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <ul className="flex min-w-0 flex-1 flex-col gap-1">
        {progress.map((entry) => {
          const position = entry.playlist_index != null && entry.playlist_total != null
            ? t('Playlist {{current, number}} of {{total, number}}', { current: entry.playlist_index, total: entry.playlist_total })
            : null
          const playlist = position && entry.playlist ? `${position} (${entry.playlist})` : position ?? entry.playlist
          const parts = [tagLabel(entry.tag), playlist || null, stageText(entry)]
            .filter((part): part is string => part !== null)
          return (
            <li key={entry.tag} className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-[12.5px] leading-snug">
              {parts.map((part, index) => (
                <span key={index} className="contents">
                  {index > 0 && <span aria-hidden="true">·</span>}
                  <span className={cn('min-w-0 truncate', index === parts.length - 1 && 'font-semibold tabular-nums')}>{part}</span>
                </span>
              ))}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
