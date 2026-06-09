import { useState } from 'react'
import { ExternalLink, Bookmark, CheckCircle, RefreshCw, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import { DifficultyBadge, PlatformBadge } from '../ui/Badge'
import { cn, formatRelativeDate } from '../../utils/helpers'
import { problemsApi } from '../../api/problemsApi'

export default function ProblemCard({ problem, onUpdate }) {
  const [expanded, setExpanded] = useState(false)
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
    <div className={cn('card-hover overflow-hidden transition-all duration-200', expanded && 'shadow-card-md')}>
      {/* Header */}
      <div className="px-4 py-3.5 flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <a href={url} target="_blank" rel="noopener noreferrer"
              className="text-sm font-semibold text-surface-800 dark:text-surface-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1 group">
              {title}
              <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            <DifficultyBadge difficulty={difficulty} />
            <PlatformBadge platform={platform} />
          </div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {tags.slice(0, 4).map((t) => (
              <span key={t} className="badge-tag">{t}</span>
            ))}
            {tags.length > 4 && <span className="text-xs text-surface-400">+{tags.length - 4}</span>}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={() => act('bookmark')} disabled={loading === 'bookmark'}
            className={cn('btn-icon transition-colors', revisionMeta?.isBookmarked
              ? 'text-amber-500 hover:text-amber-600' : 'text-surface-300 dark:text-surface-600 hover:text-amber-400')}>
            <Bookmark size={15} fill={revisionMeta?.isBookmarked ? 'currentColor' : 'none'} />
          </button>
          <button onClick={() => act('revised')} disabled={loading === 'revised' || revisionMeta?.isRevised}
            className={cn('btn-icon transition-colors', revisionMeta?.isRevised
              ? 'text-emerald-500' : 'text-surface-300 dark:text-surface-600 hover:text-emerald-400')}>
            <CheckCircle size={15} fill={revisionMeta?.isRevised ? 'currentColor' : 'none'} />
          </button>
          <button onClick={() => setExpanded(e => !e)}
            className="btn-icon text-surface-400 hover:text-surface-700 dark:hover:text-surface-200">
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>
      </div>

      {/* Expanded AI Notes */}
      {expanded && (
        <div className="border-t border-surface-100 dark:border-surface-800 animate-fade-in">
          {aiStatus === 'pending' || aiStatus === 'failed' ? (
            <div className="px-4 py-4 flex items-center justify-between">
              <p className="text-xs text-surface-400 dark:text-surface-500">
                {aiStatus === 'failed' ? 'AI generation failed.' : 'AI notes not generated yet.'}
              </p>
              <button onClick={() => act('generate')} disabled={loading === 'generate'}
                className="btn-secondary btn-sm flex items-center gap-1.5">
                <RefreshCw size={12} className={loading === 'generate' ? 'animate-spin' : ''} />
                {loading === 'generate' ? 'Generating...' : 'Generate Notes'}
              </button>
            </div>
          ) : aiStatus === 'generating' ? (
            <div className="px-4 py-4 flex items-center gap-2 text-xs text-surface-400">
              <RefreshCw size={13} className="animate-spin" /> Generating AI notes...
            </div>
          ) : hasNotes ? (
            <div className="px-4 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AIField label="Pattern" value={aiNotes.pattern} />
              <AIField label="Key Insight" value={aiNotes.keyInsight} />
              <AIField label="Approach" value={aiNotes.approach} className="sm:col-span-2" />
              <div className="flex gap-4">
                <div>
                  <p className="ai-field-label">Time</p>
                  <span className="complexity-badge">{aiNotes.timeComplexity}</span>
                </div>
                <div>
                  <p className="ai-field-label">Space</p>
                  <span className="complexity-badge">{aiNotes.spaceComplexity}</span>
                </div>
              </div>
              <AIField label="Common Mistake" value={aiNotes.commonMistake} />
              <div className="sm:col-span-2 flex items-center justify-between pt-1 border-t border-surface-100 dark:border-surface-800">
                {revisionMeta?.lastRevisedAt && (
                  <span className="flex items-center gap-1 text-xs text-surface-400">
                    <Clock size={11} /> Last revised {formatRelativeDate(revisionMeta.lastRevisedAt)}
                  </span>
                )}
                <button onClick={() => act('generate')} disabled={loading === 'generate'}
                  className="btn-ghost btn-sm flex items-center gap-1 ml-auto text-xs">
                  <RefreshCw size={11} className={loading === 'generate' ? 'animate-spin' : ''} />
                  Regenerate
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

function AIField({ label, value, className = '' }) {
  return (
    <div className={cn('ai-field', className)}>
      <p className="ai-field-label">{label}</p>
      <p className="ai-field-value">{value || '—'}</p>
    </div>
  )
}
