import { useState, useEffect } from 'react'
import { BarChart2, TrendingDown, TrendingUp, Target } from 'lucide-react'
import { analyticsApi } from '../../api/analyticsApi'
import { TopicBarChart, DifficultyPieChart } from '../../components/dashboard/TopicChart'
import StatsCard from '../../components/dashboard/StatsCard'
import Card, { CardHeader, CardBody } from '../../components/ui/Card'
import { SectionLoader } from '../../components/ui/Spinner'
import { cn } from '../../utils/helpers'

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsApi.get()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const s = data?.summary || {}

  return (
    <div className="space-y-6">
      {/* Stats row */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Solved" value={s.total || 0} icon={BarChart2} color="blue" />
          <StatsCard label="Revised" value={s.revised || 0} icon={TrendingUp} color="green"
            sub={s.total ? `${Math.round((s.revised / s.total) * 100)}% coverage` : undefined} />
          <StatsCard label="Bookmarked" value={s.bookmarked || 0} icon={Target} color="amber" />
          <StatsCard label="Pending Notes" value={(s.total || 0) - (s.withNotes || 0)} icon={TrendingDown} color="red"
            sub="Problems without AI notes" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Difficulty Distribution */}
        <Card>
          <CardHeader>
            <p className="section-title text-base">Difficulty Distribution</p>
            <p className="section-subtitle text-xs mt-0.5">Breakdown of solved problems by difficulty</p>
          </CardHeader>
          <CardBody>
            {loading ? <div className="skeleton h-44" /> : (
              <DifficultyPieChart easy={s.Easy||0} medium={s.Medium||0} hard={s.Hard||0} />
            )}
            {!loading && (
              <div className="grid grid-cols-3 gap-3 mt-4">
                {[
                  { label: 'Easy', val: s.Easy||0, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
                  { label: 'Medium', val: s.Medium||0, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
                  { label: 'Hard', val: s.Hard||0, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
                ].map(d => (
                  <div key={d.label} className={cn('rounded-xl p-3 text-center', d.bg)}>
                    <p className={cn('text-2xl font-bold tabular-nums', d.color)}>{d.val}</p>
                    <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">{d.label}</p>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Top Topics */}
        <Card>
          <CardHeader>
            <p className="section-title text-base">Most Practiced Topics</p>
            <p className="section-subtitle text-xs mt-0.5">Top 10 topics by problem count</p>
          </CardHeader>
          <CardBody>
            {loading ? <div className="skeleton h-56" /> : (
              data?.topicDistribution?.length > 0
                ? <TopicBarChart data={data.topicDistribution} />
                : <div className="h-48 flex items-center justify-center text-sm text-surface-400">No data yet</div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Weak vs Strong Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopicTable
          title="Topics to Strengthen"
          subtitle="Least revised topics — focus here"
          data={data?.weakTopics || []}
          loading={loading}
          variant="weak"
        />
        <TopicTable
          title="Strong Topics"
          subtitle="Most revised topics"
          data={data?.strongTopics || []}
          loading={loading}
          variant="strong"
        />
      </div>
    </div>
  )
}

function TopicTable({ title, subtitle, data, loading, variant }) {
  const max = data[0]?.count || 1
  return (
    <Card>
      <CardHeader>
        <p className="section-title text-base">{title}</p>
        <p className="section-subtitle text-xs mt-0.5">{subtitle}</p>
      </CardHeader>
      <CardBody>
        {loading ? <SectionLoader rows={5} /> : data.length === 0 ? (
          <div className="py-8 text-center text-sm text-surface-400">No data yet</div>
        ) : (
          <div className="space-y-3">
            {data.slice(0, 8).map((t, i) => {
              const pct = Math.max(6, Math.round((t.count / max) * 100))
              const barColor = variant === 'weak'
                ? 'bg-amber-400 dark:bg-amber-500'
                : 'bg-emerald-400 dark:bg-emerald-500'
              return (
                <div key={t._id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-surface-100 dark:bg-surface-800 flex items-center justify-center text-surface-400 text-xs font-medium">
                        {i + 1}
                      </span>
                      <span className="font-medium text-surface-700 dark:text-surface-300">{t._id}</span>
                    </div>
                    <span className="text-surface-400">{t.count}</span>
                  </div>
                  <div className="h-1.5 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
                    <div className={cn('h-full rounded-full transition-all duration-500', barColor)}
                      style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardBody>
    </Card>
  )
}
