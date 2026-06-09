import { useState } from 'react'
import { ExternalLink, Bookmark, CheckCircle, ChevronLeft, ChevronRight, Clock, RefreshCw } from 'lucide-react'
import { DifficultyBadge, PlatformBadge } from '../ui/Badge'
import { cn, formatRelativeDate } from '../../utils/helpers'
import { problemsApi } from '../../api/problemsApi'

export default function RevisionCard({ problem, onNext, onPrev, current, total, onUpdate }) {
  const [loading, setLoading] = useState('')
  const { title, difficulty, tags, platform, url, aiNotes, aiStatus, revisionMeta } = problem

  const act = async (action) => {
    setLoading(action)
    try {
      let res
      if (action === 'bookmark') res = await problemsApi.toggleBookmark(problem._id)
      else if (action === 'revised') res = await problemsApi.markRevised(problem._id)
      else if (action === 'generate') res = await problemsApi.generateNotes(problem._id)
      if (onUpdate) onUpdate(problem._id, res.data)
    } catch (e) { console.error(e) }
    finally { setLoading('') }
  }

  const hasNotes = aiStatus === 'done' && aiNotes?.pattern

  return (
    <div className="card overflow-hidden animate-slide-up">
      {/* Progress bar */}
      <div className="h-1 bg-surface-100 dark:bg-surface-800">
        <div className="h-full bg-blue-500 transition-all duration-300"
          style={{ width: `${(current / total) * 100}%` }} />
      </div>

      {/* Header */}
      <div className="px-6 py-5 border-b border-surface-100 dark:border-surface-800">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <DifficultyBadge difficulty={difficulty} />
              <PlatformBadge platform={platform} />
              <span className="text-xs text-surface-400 dark:text-surface-500">{current}/{total}</span>
            </div>
            <h2 className="text-xl font-bold text-surface-900 dark:text-surface-100 leading-snug">{title}</h2>
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 5).map(t => <span key={t} className="badge-tag">{t}</span>)}
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button onClick={() => act('bookmark')} disabled={loading==='bookmark'}
              className={cn('btn-icon', revisionMeta?.isBookmarked ? 'text-amber-500' : 'text-surface-300 dark:text-surface-600 hover:text-amber-400')}>
              <Bookmark size={17} fill={revisionMeta?.isBookmarked ? 'currentColor' : 'none'} />
            </button>
            <a href={url} target="_blank" rel="noopener noreferrer"
              className="btn-icon text-surface-300 dark:text-surface-600 hover:text-blue-500">
              <ExternalLink size={17} />
            </a>
          </div>
        </div>
      </div>

      {/* AI Notes Body */}
      <div className="px-6 py-5">
        {!hasNotes ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm text-surface-400 dark:text-surface-500">
              {aiStatus === 'generating' ? 'Generating AI notes...' : 'No AI notes yet.'}
            </p>
            {(aiStatus === 'pending' || aiStatus === 'failed') && (
              <button onClick={() => act('generate')} disabled={loading==='generate'}
                className="btn-secondary btn-sm mx-auto flex items-center gap-1.5">
                <RefreshCw size={13} className={loading==='generate' ? 'animate-spin' : ''} />
                Generate Notes
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <NoteBlock label="🧩 Pattern" value={aiNotes.pattern} highlight />
              <NoteBlock label="💡 Key Insight" value={aiNotes.keyInsight} highlight />
            </div>
            <NoteBlock label="📐 Approach" value={aiNotes.approach} />
            <div className="flex flex-wrap gap-4">
              <div>
                <p className="ai-field-label mb-1">Time Complexity</p>
                <span className="complexity-badge text-sm">{aiNotes.timeComplexity}</span>
              </div>
              <div>
                <p className="ai-field-label mb-1">Space Complexity</p>
                <span className="complexity-badge text-sm">{aiNotes.spaceComplexity}</span>
              </div>
            </div>
            <NoteBlock label="⚠️ Common Mistake" value={aiNotes.commonMistake} warn />
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button onClick={onPrev} disabled={current <= 1}
            className="btn-secondary btn-sm flex items-center gap-1.5 disabled:opacity-40">
            <ChevronLeft size={14} /> Prev
          </button>
          <button onClick={onNext} disabled={current >= total}
            className="btn-secondary btn-sm flex items-center gap-1.5 disabled:opacity-40">
            Next <ChevronRight size={14} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {revisionMeta?.lastRevisedAt && (
            <span className="hidden sm:flex items-center gap-1 text-xs text-surface-400">
              <Clock size={11} /> {formatRelativeDate(revisionMeta.lastRevisedAt)}
            </span>
          )}
          <button onClick={() => act('revised')} disabled={loading==='revised' || revisionMeta?.isRevised}
            className={cn('btn-sm flex items-center gap-1.5 font-medium transition-all',
              revisionMeta?.isRevised
                ? 'btn-ghost text-emerald-500 cursor-default'
                : 'btn-primary')}>
            <CheckCircle size={14} />
            {revisionMeta?.isRevised ? 'Revised ✓' : 'Mark Revised'}
          </button>
        </div>
      </div>
    </div>
  )
}

function NoteBlock({ label, value, highlight, warn }) {
  return (
    <div className={cn('p-4 rounded-xl border',
      highlight ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30'
      : warn ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-900/30'
      : 'bg-surface-50 dark:bg-surface-800/50 border-surface-100 dark:border-surface-800')}>
      <p className={cn('text-xs font-semibold uppercase tracking-wider mb-1.5',
        highlight ? 'text-blue-500 dark:text-blue-400'
        : warn ? 'text-amber-500 dark:text-amber-400'
        : 'text-surface-400 dark:text-surface-500')}>{label}</p>
      <p className="text-sm text-surface-700 dark:text-surface-300 leading-relaxed">{value || '—'}</p>
    </div>
  )
}
