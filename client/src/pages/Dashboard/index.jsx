import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen, CheckCircle, Bookmark, RefreshCw,
  Zap, ArrowRight, AlertCircle, Code2
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { analyticsApi } from '../../api/analyticsApi'
import { problemsApi } from '../../api/problemsApi'
import StatsCard from '../../components/dashboard/StatsCard'
import { TopicBarChart, DifficultyPieChart } from '../../components/dashboard/TopicChart'
import RecentProblems from '../../components/dashboard/RecentProblems'
import Button from '../../components/ui/Button'
import Card, { CardHeader, CardBody } from '../../components/ui/Card'
import { SectionLoader } from '../../components/ui/Spinner'

export default function Dashboard() {
  const { user } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [fetching, setFetching] = useState(false)
  const [fetchMsg, setFetchMsg] = useState('')
  const [fetchError, setFetchError] = useState('')

  useEffect(() => {
    analyticsApi.get()
      .then((d) => setAnalytics(d.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const hasProfiles = user?.profiles?.leetcode || user?.profiles?.geeksforgeeks

  const handleFetch = async () => {
    setFetching(true)
    setFetchMsg('')
    setFetchError('')
    try {
      const res = await problemsApi.fetch('all')
      setFetchMsg(res.message)
      const d = await analyticsApi.get()
      setAnalytics(d.data)
    } catch (err) {
      setFetchError(err.message)
    } finally {
      setFetching(false)
    }
  }

  const summary = analytics?.summary || {}
  const total = summary.total || 0

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-surface-900 dark:text-surface-100">
            Good {getGreeting()}, {user?.username} 👋
          </h2>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-0.5">
            {total > 0
              ? `You've stored ${total} problems. Keep revising!`
              : "Let's fetch your solved problems to get started."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!hasProfiles && (
            <Link to="/settings">
              <Button variant="secondary" size="sm">
                <Code2 size={14} /> Add Profiles
              </Button>
            </Link>
          )}
          <Button
            size="sm"
            onClick={handleFetch}
            loading={fetching}
            disabled={!hasProfiles}
          >
            <RefreshCw size={14} />
            {fetching ? 'Fetching...' : 'Sync Problems'}
          </Button>
        </div>
      </div>

      {/* Fetch status messages */}
      {fetchMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-700 dark:text-emerald-400 animate-fade-in">
          <CheckCircle size={15} />
          {fetchMsg}
        </div>
      )}
      {fetchError && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400 animate-fade-in">
          <AlertCircle size={15} />
          {fetchError}
        </div>
      )}

      {/* No profiles warning */}
      {!hasProfiles && (
        <div className="card p-5 border-dashed border-2 border-surface-200 dark:border-surface-700 text-center space-y-2">
          <Code2 size={28} className="mx-auto text-surface-300 dark:text-surface-600" />
          <p className="text-sm font-medium text-surface-700 dark:text-surface-300">
            No coding profiles linked yet
          </p>
          <p className="text-xs text-surface-400 dark:text-surface-500">
            Go to Settings and add your LeetCode or GeeksForGeeks username to get started.
          </p>
          <Link to="/settings">
            <Button size="sm" className="mt-1">Go to Settings</Button>
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Problems" value={total} icon={BookOpen} color="blue" />
          <StatsCard label="Revised" value={summary.revised || 0} icon={CheckCircle} color="green"
            sub={total ? `${Math.round((summary.revised / total) * 100)}% complete` : undefined} />
          <StatsCard label="Bookmarked" value={summary.bookmarked || 0} icon={Bookmark} color="amber" />
          <StatsCard label="Hard Problems" value={summary.Hard || 0} icon={Zap} color="red"
            sub={`${summary.Easy || 0} Easy · ${summary.Medium || 0} Medium`} />
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Topic Distribution */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <p className="section-title text-base">Topic Distribution</p>
                <p className="section-subtitle text-xs mt-0.5">Most practiced topics</p>
              </div>
            </div>
          </CardHeader>
          <CardBody>
            {loading ? <div className="skeleton h-48" /> : (
              analytics?.topicDistribution?.length > 0
                ? <TopicBarChart data={analytics.topicDistribution} />
                : <EmptyChart label="Fetch problems to see topic breakdown" />
            )}
          </CardBody>
        </Card>

        {/* Difficulty Pie */}
        <Card>
          <CardHeader>
            <p className="section-title text-base">Difficulty Split</p>
          </CardHeader>
          <CardBody>
            {loading ? <div className="skeleton h-40" /> : (
              <DifficultyPieChart
                easy={summary.Easy || 0}
                medium={summary.Medium || 0}
                hard={summary.Hard || 0}
              />
            )}
          </CardBody>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Revised */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <p className="section-title text-base">Recently Revised</p>
              <Link to="/problems?revised=true" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                View all <ArrowRight size={12} />
              </Link>
            </div>
          </CardHeader>
          <CardBody className="py-2">
            {loading ? <SectionLoader rows={3} /> : (
              <RecentProblems problems={analytics?.recentlyRevised || []} />
            )}
          </CardBody>
        </Card>

        {/* Weak Topics */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <p className="section-title text-base">Topics to Strengthen</p>
              <Link to="/analytics" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                Full analytics <ArrowRight size={12} />
              </Link>
            </div>
          </CardHeader>
          <CardBody>
            {loading ? <SectionLoader rows={4} /> : (
              analytics?.weakTopics?.length > 0 ? (
                <div className="space-y-3">
                  {analytics.weakTopics.slice(0, 5).map((t, i) => (
                    <WeakTopicRow key={t._id} topic={t} rank={i + 1}
                      max={analytics.weakTopics[analytics.weakTopics.length - 1]?.count || 1} />
                  ))}
                </div>
              ) : (
                <EmptyChart label="No topic data yet" />
              )
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

function WeakTopicRow({ topic, max }) {
  const pct = Math.max(8, Math.round((topic.count / (max * 3)) * 100))
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-surface-700 dark:text-surface-300">{topic._id}</span>
        <span className="text-surface-400">{topic.count} problem{topic.count !== 1 ? 's' : ''}</span>
      </div>
      <div className="h-1.5 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-400 dark:bg-amber-500 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function EmptyChart({ label }) {
  return (
    <div className="h-40 flex items-center justify-center text-sm text-surface-400 dark:text-surface-500">
      {label}
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
