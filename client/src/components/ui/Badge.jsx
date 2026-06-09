import { cn } from '../../utils/helpers'

const variants = {
  easy: 'badge-easy',
  medium: 'badge-medium',
  hard: 'badge-hard',
  tag: 'badge-tag',
  lc: 'badge-lc',
  gfg: 'badge-gfg',
  default: 'badge bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400',
}

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={cn(variants[variant] || variants.default, className)}>
      {children}
    </span>
  )
}

export function DifficultyBadge({ difficulty }) {
  const v = { Easy: 'easy', Medium: 'medium', Hard: 'hard', School: 'easy', Basic: 'easy' }
  return <Badge variant={v[difficulty] || 'default'}>{difficulty}</Badge>
}

export function PlatformBadge({ platform }) {
  return (
    <Badge variant={platform === 'leetcode' ? 'lc' : 'gfg'}>
      {platform === 'leetcode' ? 'LeetCode' : 'GFG'}
    </Badge>
  )
}
