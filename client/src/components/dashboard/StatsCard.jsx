import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '../../utils/helpers'

export default function StatsCard({ label, value, icon: Icon, color = 'blue', sub, trend }) {
  const colors = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
  }

  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', colors[color])}>
          <Icon size={17} />
        </div>
        {trend != null && (
          <div className={cn('flex items-center gap-0.5 text-xs font-medium',
            trend > 0 ? 'text-emerald-500' : trend < 0 ? 'text-red-500' : 'text-surface-400'
          )}>
            {trend > 0 ? <TrendingUp size={13} /> : trend < 0 ? <TrendingDown size={13} /> : <Minus size={13} />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <div className="mt-3">
        <div className="text-2xl font-bold text-surface-900 dark:text-surface-100 tabular-nums">
          {value ?? '—'}
        </div>
        <div className="text-xs font-medium text-surface-500 dark:text-surface-400 mt-0.5">{label}</div>
        {sub && <div className="text-xs text-surface-400 dark:text-surface-600 mt-1">{sub}</div>}
      </div>
    </div>
  )
}
