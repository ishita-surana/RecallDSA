import { useState, useEffect, useCallback } from 'react'
import { BookOpen, RefreshCw, ChevronsDown } from 'lucide-react'
import { problemsApi } from '../../api/problemsApi'
import FilterBar from '../../components/problems/FilterBar'
import ProblemCard from '../../components/problems/ProblemCard'
import Button from '../../components/ui/Button'
import { SectionLoader } from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'

const DEFAULT_FILTERS = { search: '', difficulty: '', platform: '', tag: '', bookmarked: '', revised: '' }
const PAGE_SIZE = 50

export default function Problems() {
  const { user } = useAuth()
  const [problems, setProblems] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 })
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [fetchMsg, setFetchMsg] = useState('')
  const [page, setPage] = useState(1)

  const load = useCallback(async (f = filters, p = 1, append = false) => {
    if (!append) setLoading(true)
    else setLoadingMore(true)
    try {
      const params = {
        page: p,
        limit: PAGE_SIZE,
        ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)),
      }
      const res = await problemsApi.getAll(params)
      if (append) {
        setProblems(prev => [...prev, ...(res.data || [])])
      } else {
        setProblems(res.data || [])
      }
      setPagination(res.pagination)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [filters])

  useEffect(() => {
    setPage(1)
    load(filters, 1, false)
  }, [filters])

  const handleFilterChange = (newF) => {
    setFilters(newF)
  }

  const handleLoadMore = async () => {
    const nextPage = page + 1
    setPage(nextPage)
    await load(filters, nextPage, true)
  }

  const handleFetch = async () => {
    setFetching(true)
    setFetchMsg('')
    try {
      const res = await problemsApi.fetch('all')
      setFetchMsg(res.message || 'Sync complete!')
      load(filters, 1, false)
    } catch (e) {
      setFetchMsg(e.message || 'Sync failed')
    } finally {
      setFetching(false)
    }
  }

  const handleUpdate = (id, updatedData) => {
    setProblems(prev =>
      prev.map(p => (p._id === id ? { ...p, ...updatedData?.problem, ...updatedData } : p))
    )
  }

  const hasProfiles = user?.profiles?.leetcode || user?.profiles?.geeksforgeeks
  const hasMore = pagination.page < pagination.totalPages

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-base font-semibold text-surface-900 dark:text-surface-100 flex items-center gap-2">
            <BookOpen size={16} className="text-blue-600" />
            Problems
          </h1>
          <p className="text-xs text-surface-400 dark:text-surface-500 mt-0.5">
            Showing {problems.length} of {pagination.total} problem{pagination.total !== 1 ? 's' : ''}
          </p>
        </div>
        <Button size="sm" onClick={handleFetch} loading={fetching} disabled={!hasProfiles}>
          <RefreshCw size={13} />
          {fetching ? 'Syncing...' : 'Sync from Profile'}
        </Button>
      </div>

      {fetchMsg && (
        <div className={`px-3 py-2.5 rounded-lg border text-xs ${fetchMsg.toLowerCase().includes('fail') || fetchMsg.toLowerCase().includes('error')
          ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
          : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400'
          }`}>
          {fetchMsg}
        </div>
      )}

      {!hasProfiles && (
        <div className="px-3 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400">
          ⚠️ Add your LeetCode or GFG username in <strong>Settings</strong> to sync problems.
        </div>
      )}

      {hasProfiles && !user?.profiles?.leetcodeSession && (
        <div className="px-3 py-2.5 rounded-lg bg-amber-50/60 dark:bg-amber-900/10 border border-amber-200/70 dark:border-amber-800/40 text-xs text-amber-700 dark:text-amber-500">
          🍪 <strong>Tip:</strong> You're limited to your 20 most recent submissions. Add a <strong>LeetCode Session Cookie</strong> in <strong>Settings → Coding Profiles</strong> to sync all {user?.profiles?.leetcode ? '500+' : ''} solved problems.
        </div>
      )}


      {/* Filters */}
      <div className="card p-4">
        <FilterBar filters={filters} onChange={handleFilterChange} />
      </div>

      {/* Problem List */}
      {loading ? (
        <SectionLoader rows={8} />
      ) : problems.length === 0 ? (
        <div className="card py-16 text-center space-y-2">
          <BookOpen size={28} className="mx-auto text-surface-300 dark:text-surface-600" />
          <p className="text-sm font-medium text-surface-600 dark:text-surface-400">No problems found</p>
          <p className="text-xs text-surface-400 dark:text-surface-500">
            {pagination.total === 0
              ? 'Sync your profiles to get started'
              : 'Try changing your filters'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {problems.map(p => (
            <ProblemCard key={p._id} problem={p} onUpdate={handleUpdate} />
          ))}
        </div>
      )}

      {/* Load More */}
      {hasMore && !loading && (
        <div className="flex items-center justify-center pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleLoadMore}
            loading={loadingMore}
            disabled={loadingMore}
          >
            <ChevronsDown size={14} />
            {loadingMore ? 'Loading...' : `Load More (${pagination.total - problems.length} remaining)`}
          </Button>
        </div>
      )}

      {/* Pagination info */}
      {!hasMore && problems.length > 0 && (
        <p className="text-center text-xs text-surface-400 dark:text-surface-600 pt-2">
          All {pagination.total} problems loaded
        </p>
      )}
    </div>
  )
}
