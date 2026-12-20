import { useNavigate } from 'react-router-dom'

import { CacheStatistics } from '@/components/mappings/CacheStatistics'
import { t, useTranslation } from '@/i18n'

export default function Statistics() {
  useTranslation()
  const navigate = useNavigate()
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold tracking-tight text-text sm:text-[22px]">{t("Statistics")}</h1>
      <CacheStatistics onOpen={(provider, kind) => navigate(`/mappings?provider=${encodeURIComponent(provider)}&kind=${kind}`)} />
    </div>
  )
}
