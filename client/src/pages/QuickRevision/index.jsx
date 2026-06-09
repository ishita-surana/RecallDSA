import { useState, useEffect } from 'react'
import { Zap, BookOpen, Filter } from 'lucide-react'
import { problemsApi } from '../../api/problemsApi'
import RevisionCard from '../../components/revision/RevisionCard'
import { SectionLoader } from '../../components/ui/Spinner'
import { cn } from '../../utils/helpers'

const MODES = [
  { key: '', label: 'All' },
  { key: 'Easy', label: 'Easy' },
  { key: 'Medium', label: 'Medium' },
  { key: 'Hard', label: 'Hard' },
  { key: 'bookmarked', label: 'Bookmarked' },
]

export default function QuickRevision() {
  const [problems, setProblems] = useState([])
  const [index, setIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('')

  const fetchProblems = async (m) => {
    setLoading(true)
    try {
      const params = { limit: 100, aiStatus: 'done' }
      if (m === 'bookmarked') params.bookmarked = 'true'
      else if (m) params.difficulty = m
      const res = await problemsApi.getAll(params)
      setProblems(res.data || [])
      setIndex(0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchProblems(mode) }, [mode])

  const handleUpdate = (id, updated) => {
    setProblems(prev => prev.map(p => p._id === id ? { ...p, ...updated?.problem, ...updated } : p))
  }

  const current = problems[index]

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap size={18} className="text-blue-500" />
          <p className="text-sm text-surface-500 dark:text-surface-400 font-medium">
            {problems.length} problems with AI notes
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Filter size={13} className="text-surface-400" />
          <div className="flex gap-1">
            {MODES.map(m => (
              <button key={m.key} onClick={() => setMode(m.key)}
                className={cn('px-2.5 py-1 rounded-md text-xs font-medium border transition-all',
                  mode === m.key
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                    : 'bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 border-surface-200 dark:border-surface-700 hover:border-surface-300')}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? <SectionLoader rows={4} /> : problems.length === 0 ? (
        <div className="card py-20 text-center space-y-3">
          <BookOpen size={32} className="mx-auto text-surface-300 dark:text-surface-600" />
          <p className="text-base font-medium text-surface-600 dark:text-surface-400">No problems with AI notes</p>
          <p className="text-sm text-surface-400 dark:text-surface-500">
            Sync your profiles and let AI generate notes for your problems first.
          </p>
        </div>
      ) : (
        <RevisionCard
          problem={current}
          current={index + 1}
          total={problems.length}
          onNext={() => setIndex(i => Math.min(i + 1, problems.length - 1))}
          onPrev={() => setIndex(i => Math.max(i - 1, 0))}
          onUpdate={handleUpdate}
        />
      )}

      {/* Thumbnail strip */}
      {!loading && problems.length > 0 && (
        <div className="card p-3 overflow-x-auto">
          <div className="flex gap-1.5 min-w-0">
            {problems.slice(0, 30).map((p, i) => (
              <button key={p._id} onClick={() => setIndex(i)}
                title={p.title}
                className={cn('flex-shrink-0 w-7 h-7 rounded text-xs font-bold transition-all',
                  i === index ? 'bg-blue-500 text-white'
                  : p.revisionMeta?.isRevised ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400'
                  : 'bg-surface-100 dark:bg-surface-800 text-surface-500 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700')}>
                {i + 1}
              </button>
            ))}
            {problems.length > 30 && (
              <span className="flex-shrink-0 px-2 flex items-center text-xs text-surface-400">
                +{problems.length - 30} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
