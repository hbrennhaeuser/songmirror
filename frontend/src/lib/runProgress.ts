import { t } from '@/i18n'
import type { SyncProgress } from '@/types'

/** What the pass is doing right now for one service, e.g. "Resolving 100 of 2000". */
export function stageText(entry: SyncProgress): string {
  const { current, total } = entry
  if (entry.stage === 'reading') return t('Reading playlists')
  if (entry.stage === 'resolving' && current != null && total != null) {
    return t('Resolving {{current, number}} of {{total, number}}', { current, total })
  }
  if (entry.stage === 'adding' && total != null) return t('Adding songs: {{count, number}}', { count: total })
  if (entry.stage === 'removing' && current != null && total != null) {
    return t('Removing {{current, number}} of {{total, number}}', { current, total })
  }
  return t('Starting')
}
