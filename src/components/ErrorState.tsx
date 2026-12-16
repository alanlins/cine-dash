import { AlertCircle, RefreshCw } from 'lucide-react'
import { useI18n } from '@/i18n/context'

interface ErrorStateProps {
  error: string
  onRetry?: () => void
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const { t } = useI18n()
  const isMissingApiKey = error.includes('VITE_TMDB_API_KEY')

  return (
    <div role="alert" className="flex flex-col items-center justify-center px-4 py-12">
      <AlertCircle size={48} className="mb-4 text-error" aria-hidden />
      <h2 className="mb-2 text-xl font-bold text-slate-100 md:text-2xl">{t('error.title')}</h2>

      <div className="mb-6 max-w-md rounded-lg bg-slate-800 p-4 md:p-6">
        {isMissingApiKey ? (
          <>
            <p className="mb-4 text-sm text-slate-300 md:text-base">{t('error.keyIntro')}</p>
            <ol className="mb-4 list-inside list-decimal space-y-2 text-sm text-slate-400">
              <li>{t('error.keyStep1')}</li>
              <li>{t('error.keyStep2')}</li>
              <li>{t('error.keyStep3')}</li>
              <li>{t('error.keyStep4')}</li>
            </ol>
          </>
        ) : (
          <p className="break-words text-sm text-slate-300 md:text-base">{error}</p>
        )}
      </div>

      {onRetry && !isMissingApiKey && (
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-light"
        >
          <RefreshCw size={18} aria-hidden />
          {t('error.retry')}
        </button>
      )}
    </div>
  )
}
