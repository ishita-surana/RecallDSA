import { Sun, Moon, Bell } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useLocation } from 'react-router-dom'

const TITLES = {
  '/': { title: 'Dashboard', subtitle: 'Your DSA revision overview' },
  '/problems': { title: 'Problems', subtitle: 'All your solved problems' },
  '/revise': { title: 'Quick Revision', subtitle: 'Rapid interview-focused review' },
  '/analytics': { title: 'Analytics', subtitle: 'Insights into your preparation' },
  '/settings': { title: 'Settings', subtitle: 'Manage your account and preferences' },
}

export default function Navbar() {
  const { dark, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const info = TITLES[pathname] || { title: 'DSA Revision AI', subtitle: '' }

  return (
    <header className="sticky top-0 z-20 h-16 flex items-center justify-between px-6 border-b border-surface-200 dark:border-surface-800 bg-white/80 dark:bg-surface-900/80 backdrop-blur-md">
      <div>
        <h1 className="text-base font-semibold text-surface-900 dark:text-surface-100">
          {info.title}
        </h1>
        {info.subtitle && (
          <p className="text-xs text-surface-400 dark:text-surface-500">{info.subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={toggleTheme}
          className="btn-icon text-surface-500 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800"
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button className="btn-icon text-surface-500 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800" title="Notifications">
          <Bell size={16} />
        </button>
      </div>
    </header>
  )
}
