import { ExternalLink, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DifficultyBadge, PlatformBadge } from '../ui/Badge'
import { formatRelativeDate } from '../../utils/helpers'

export default function RecentProblems({ problems = [] }) {
  if (problems.length === 0) {
    return (
      <div className="py-10 text-center">
        <Zap size={24} className="mx-auto mb-2 text-surface-300 dark:text-surface-600" />
        <p className="text-sm text-surface-400 dark:text-surface-500">No recently revised problems</p>
        <Link to="/problems" className="text-xs text-blue-500 hover:underline mt-1 inline-block">
          Browse problems →
        </Link>
      </div>
    )
  }

  return (
    <div className="divide-y divide-surface-100 dark:divide-surface-800">
      {problems.map((p) => (
        <div key={p._id} className="flex items-center gap-3 py-3 px-1 hover:bg-surface-50 dark:hover:bg-surface-800/50 rounded-lg transition-colors px-2 -mx-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-surface-800 dark:text-surface-200 truncate">
                {p.title}
              </span>
              <DifficultyBadge difficulty={p.difficulty} />
              <PlatformBadge platform={p.platform} />
            </div>
            <p className="text-xs text-surface-400 dark:text-surface-500 mt-0.5">
              Revised {formatRelativeDate(p.revisionMeta?.lastRevisedAt)}
            </p>
          </div>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-icon text-surface-300 hover:text-surface-600 dark:text-surface-600 dark:hover:text-surface-300 flex-shrink-0"
          >
            <ExternalLink size={13} />
          </a>
        </div>
      ))}
    </div>
  )
}
