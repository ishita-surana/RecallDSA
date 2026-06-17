import { useState, useRef } from 'react'
import {
  Trophy, ChevronDown, ChevronUp, AlertTriangle,
  Code2, Filter, Search, Flame, Star, BookMarked
} from 'lucide-react'
import { TOP_QUESTIONS, CATEGORIES, DIFFICULTIES } from './data'

const DIFF_STYLE = {
  Easy: 'badge-easy',
  Medium: 'badge-medium',
  Hard: 'badge-hard',
}

const DIFF_DOT = {
  Easy: 'bg-emerald-500',
  Medium: 'bg-amber-500',
  Hard: 'bg-red-500',
}

function HighlightedCode({ code }) {
  // Highlight ⚠️ comment lines
  const lines = code.split('\n')
  return (
    <pre className="text-xs leading-relaxed overflow-x-auto font-mono">
      {lines.map((line, i) => {
        const isWarning = line.includes('⚠️')
        return (
          <div
            key={i}
            className={
              isWarning
                ? 'bg-amber-500/15 border-l-2 border-amber-400 pl-1 -ml-1 rounded-sm text-amber-300'
                : 'text-slate-300'
            }
          >
            <span className="select-none text-slate-600 mr-3 text-[10px]">
              {String(i + 1).padStart(2, ' ')}
            </span>
            {line}
          </div>
        )
      })}
    </pre>
  )
}

function QuestionCard({ q }) {
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState('cpp')

  return (
    <div className="card overflow-hidden transition-all duration-200">
      {/* Header row */}
      <button
        className="w-full text-left px-5 py-4 flex items-start gap-4 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors"
        onClick={() => setOpen(o => !o)}
      >
        {/* Number badge */}
        <div className="w-8 h-8 rounded-lg bg-surface-100 dark:bg-surface-800 flex items-center justify-center flex-shrink-0 text-xs font-bold text-surface-500 dark:text-surface-400">
          {q.id}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-surface-900 dark:text-surface-100">{q.title}</span>
            <span className={`badge ${DIFF_STYLE[q.difficulty]}`}>{q.difficulty}</span>
            <span className="badge bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">{q.pattern}</span>
          </div>
          <p className="text-xs text-surface-500 dark:text-surface-400 truncate pr-4">{q.description}</p>
          <div className="flex gap-3 mt-1.5">
            <span className="complexity-badge">⏱ {q.timeComplexity}</span>
            <span className="complexity-badge">💾 {q.spaceComplexity}</span>
          </div>
        </div>

        <div className="flex-shrink-0 text-surface-400">
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {/* Expanded content */}
      {open && (
        <div className="border-t border-surface-200 dark:border-surface-800 divide-y divide-surface-100 dark:divide-surface-800">
          {/* Approach */}
          <div className="px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-surface-400 dark:text-surface-500 mb-1.5">
              Approach
            </p>
            <p className="text-sm text-surface-700 dark:text-surface-300 leading-relaxed">{q.approach}</p>
          </div>

          {/* Mistakes */}
          <div className="px-5 py-4 bg-amber-50/50 dark:bg-amber-900/10">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={14} className="text-amber-600 dark:text-amber-400" />
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Common Mistakes — Remember These!
              </p>
            </div>
            <ul className="space-y-1.5">
              {q.mistakes.map((m, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-amber-200 dark:bg-amber-800 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  {m}
                </li>
              ))}
            </ul>
          </div>

          {/* Code */}
          <div className="px-5 py-4">
            {/* Lang tabs */}
            <div className="flex items-center gap-2 mb-3">
              <Code2 size={14} className="text-surface-400" />
              <div className="flex gap-1 bg-surface-100 dark:bg-surface-800 p-0.5 rounded-lg">
                {['cpp', 'java'].map(l => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                      lang === l
                        ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-100 shadow-sm'
                        : 'text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-200'
                    }`}
                  >
                    {l === 'cpp' ? 'C++' : 'Java'}
                  </button>
                ))}
              </div>
              <span className="text-xs text-surface-400 dark:text-surface-500 ml-auto">
                🔶 Highlighted lines = mistake-prone
              </span>
            </div>

            {/* Code block */}
            <div className="rounded-xl bg-[#0d1117] border border-surface-200 dark:border-surface-700 p-4">
              <HighlightedCode code={lang === 'cpp' ? q.cpp : q.java} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function TopQuestions() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [difficulty, setDifficulty] = useState('All')

  const filtered = TOP_QUESTIONS.filter(q => {
    const matchSearch = q.title.toLowerCase().includes(search.toLowerCase()) ||
      q.pattern.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'All' || q.category === category
    const matchDiff = difficulty === 'All' || q.difficulty === difficulty
    return matchSearch && matchCat && matchDiff
  })

  const counts = {
    Easy: TOP_QUESTIONS.filter(q => q.difficulty === 'Easy').length,
    Medium: TOP_QUESTIONS.filter(q => q.difficulty === 'Medium').length,
    Hard: TOP_QUESTIONS.filter(q => q.difficulty === 'Hard').length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-surface-900 dark:text-surface-100 flex items-center gap-2">
            <Trophy size={20} className="text-amber-500" />
            Top DSA Questions
          </h1>
          <p className="text-xs text-surface-400 dark:text-surface-500 mt-0.5">
            {TOP_QUESTIONS.length} must-know problems · C++ & Java solutions · Mistake highlights
          </p>
        </div>
        {/* Stat pills */}
        <div className="flex gap-2 flex-wrap">
          {Object.entries(counts).map(([d, c]) => (
            <div key={d} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold badge ${DIFF_STYLE[d]}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${DIFF_DOT[d]}`} />
              {c} {d}
            </div>
          ))}
        </div>
      </div>

      {/* Legend banner */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-900/15 border border-amber-200 dark:border-amber-800">
        <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
          <strong>How to use:</strong> Click any question to expand. In the code view, lines with a{' '}
          <span className="bg-amber-400/30 px-1 rounded font-mono">⚠️</span>{' '}
          comment are highlighted in amber — these are the exact lines where most mistakes happen.
          Study them carefully before your interview!
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            className="input pl-8 py-2 text-xs"
            placeholder="Search questions or patterns..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Category */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                category === c
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Difficulty */}
        <div className="flex gap-1.5">
          {DIFFICULTIES.map(d => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                difficulty === d
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-surface-400 dark:text-surface-500">
        Showing {filtered.length} of {TOP_QUESTIONS.length} questions
      </p>

      {/* Question list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <BookMarked size={32} className="mx-auto mb-3 text-surface-300 dark:text-surface-600" />
            <p className="text-sm text-surface-500 dark:text-surface-400">No questions match your filters.</p>
          </div>
        ) : (
          filtered.map(q => <QuestionCard key={q.id} q={q} />)
        )}
      </div>
    </div>
  )
}
