import { GeneralStatistics } from '@/components/statistics/GeneralStatistics'
import { ProviderStatistics } from '@/components/statistics/ProviderStatistics'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadingStatus, Skeleton } from '@/components/ui/Skeleton'
import { useStatistics } from '@/hooks/useStatistics'
import { t, useTranslation } from '@/i18n'

export default function Statistics() {
  useTranslation()
  const { stats, error } = useStatistics()
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold tracking-tight text-text sm:text-[22px]">{t("Statistics")}</h1>
      {error && <p className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
      {!stats && !error && (
        <LoadingStatus label={t("Loading statistics…")}>
          <Skeleton className="h-64 w-full" />
        </LoadingStatus>
      )}
      {stats && (
        <>
          <Card className="flex flex-col gap-4 p-4 sm:p-6">
            <h2 className="text-[15px] font-bold text-text">{t("General")}</h2>
            <GeneralStatistics general={stats.general} />
          </Card>
          {stats.providers.length > 0 ? (
            <Card className="flex flex-col gap-4 p-4 sm:p-6">
              <h2 className="text-[15px] font-bold text-text">{t("Services")}</h2>
              <ProviderStatistics providers={stats.providers} />
            </Card>
          ) : (
            <EmptyState title={t("Nothing cached yet")} />
          )}
        </>
      )}
    </div>
  )
}
