import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useI18n } from '@/i18n/context'
import type { MediaType } from '@/types'

export interface ChartData {
  sampleSize: number
  genres: Array<{ name: string; count: number }>
  ratingByYear: Array<{ year: number; avgRating: number; count: number }>
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#ef4444', '#84cc16']

const tooltipProps = {
  contentStyle: { backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' },
  labelStyle: { color: '#e2e8f0', fontWeight: 600 },
  itemStyle: { color: '#cbd5e1' },
  cursor: { fill: 'rgba(148, 163, 184, 0.1)' },
}

export function DashboardCharts({ data, mediaType }: { data: ChartData; mediaType: MediaType }) {
  const { t } = useI18n()
  const media = t(mediaType === 'movie' ? 'media.movie' : 'media.tv').toLowerCase()
  const topGenres = data.genres.slice(0, 8)
  const pieGenres = data.genres.slice(0, 6)
  const years = data.ratingByYear.slice(-20)

  return (
    <div className="space-y-8">
      {topGenres.length > 0 && (
        <section className="rounded-lg bg-slate-800 p-4 md:p-6">
          <h2 className="text-xl font-bold">{t('dashboard.genres')}</h2>
          <p className="mb-6 text-sm text-slate-400">{t('dashboard.genresHint', { count: data.sampleSize, media })}</p>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={topGenres} margin={{ bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  angle={-40}
                  textAnchor="end"
                  height={90}
                  interval={0}
                  tick={{ fontSize: 12 }}
                />
                <YAxis stroke="#94a3b8" allowDecimals={false} width={32} />
                <Tooltip {...tooltipProps} />
                <Bar dataKey="count" name={t('dashboard.titles')} fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

            {/* Legend instead of slice labels: labels overflow on phones. */}
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={pieGenres} dataKey="count" nameKey="name" innerRadius="45%" outerRadius="75%" paddingAngle={2}>
                  {pieGenres.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} stroke="#1e293b" />
                  ))}
                </Pie>
                <Tooltip {...tooltipProps} />
                <Legend wrapperStyle={{ fontSize: 13, color: '#cbd5e1' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {years.length > 1 && (
        <section className="rounded-lg bg-slate-800 p-4 md:p-6">
          <h2 className="text-xl font-bold">{t('dashboard.byYear')}</h2>
          <p className="mb-6 text-sm text-slate-400">{t('dashboard.byYearHint')}</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={years}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="year" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" domain={[0, 10]} width={32} />
              <Tooltip {...tooltipProps} />
              <Line
                type="monotone"
                dataKey="avgRating"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', r: 4 }}
                activeDot={{ r: 6 }}
                name={t('dashboard.avgRating')}
              />
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}
    </div>
  )
}
