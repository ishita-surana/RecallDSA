import { useState } from 'react'
import { Search, X, ChevronDown } from 'lucide-react'
import { cn } from '../../utils/helpers'

const DIFFICULTIES = ['Easy', 'Medium', 'Hard']
const PLATFORMS = [{ value: 'leetcode', label: 'LeetCode' }, { value: 'geeksforgeeks', label: 'GFG' }]
const TOPICS = [
  'Array','String','Hash Table','Dynamic Programming','Math','Greedy','Sorting',
  'Binary Search','Two Pointers','Sliding Window','Tree','Graph','Linked List',
  'Stack','Heap (Priority Queue)','Depth-First Search','Breadth-First Search',
  'Backtracking','Bit Manipulation','Trie','Union Find','Prefix Sum',
]

export default function FilterBar({ filters, onChange }) {
  const [topicOpen, setTopicOpen] = useState(false)
  const set = (key, val) => onChange({ ...filters, [key]: val })
  const toggle = (key, val) => set(key, filters[key] === val ? '' : val)
  const clearAll = () => onChange({ search:'', difficulty:'', platform:'', tag:'', bookmarked:'', revised:'' })
  const activeCount = [filters.difficulty, filters.platform, filters.tag, filters.bookmarked, filters.revised].filter(Boolean).length

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
        <input className="input pl-9 pr-8" placeholder="Search problems, topics..."
          value={filters.search || ''} onChange={(e) => set('search', e.target.value)} />
        {filters.search && (
          <button className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400" onClick={() => set('search','')}>
            <X size={13} />
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {DIFFICULTIES.map((d) => (
          <button key={d} onClick={() => toggle('difficulty', d)}
            className={cn('px-2.5 py-1 rounded-md text-xs font-medium border transition-all',
              filters.difficulty === d
                ? d==='Easy' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                  : d==='Medium' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                  : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800'
                : 'bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 border-surface-200 dark:border-surface-700 hover:border-surface-300')}>
            {d}
          </button>
        ))}
        <div className="w-px h-5 bg-surface-200 dark:bg-surface-700" />
        {PLATFORMS.map((p) => (
          <button key={p.value} onClick={() => toggle('platform', p.value)}
            className={cn('px-2.5 py-1 rounded-md text-xs font-medium border transition-all',
              filters.platform === p.value
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                : 'bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 border-surface-200 dark:border-surface-700 hover:border-surface-300')}>
            {p.label}
          </button>
        ))}
        <div className="w-px h-5 bg-surface-200 dark:bg-surface-700" />
        {[{key:'bookmarked',val:'true',label:'Bookmarked'},{key:'revised',val:'true',label:'Revised'}].map(({key,val,label}) => (
          <button key={key} onClick={() => toggle(key, val)}
            className={cn('px-2.5 py-1 rounded-md text-xs font-medium border transition-all',
              filters[key]===val
                ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800'
                : 'bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 border-surface-200 dark:border-surface-700 hover:border-surface-300')}>
            {label}
          </button>
        ))}
        <div className="relative">
          <button onClick={() => setTopicOpen(o => !o)}
            className={cn('flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-all',
              filters.tag
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                : 'bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 border-surface-200 dark:border-surface-700 hover:border-surface-300')}>
            {filters.tag || 'Topic'}<ChevronDown size={12} className={cn('transition-transform', topicOpen && 'rotate-180')} />
          </button>
          {topicOpen && (
            <div className="absolute top-full left-0 mt-1 z-20 card w-52 p-2 shadow-card-md max-h-56 overflow-y-auto">
              {TOPICS.map((t) => (
                <button key={t} onClick={() => { toggle('tag', t); setTopicOpen(false) }}
                  className={cn('w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors',
                    filters.tag===t ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                      : 'text-surface-600 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800')}>
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
        {activeCount > 0 && (
          <button onClick={clearAll} className="flex items-center gap-1 text-xs text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 ml-auto">
            <X size={12} /> Clear ({activeCount})
          </button>
        )}
      </div>
    </div>
  )
}
