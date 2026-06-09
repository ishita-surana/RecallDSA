export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export function formatDate(date) {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatRelativeDate(date) {
  if (!date) return '—'
  const diff = Date.now() - new Date(date).getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`
  return formatDate(date)
}

export function getDifficultyColor(difficulty) {
  const map = { Easy: 'text-emerald-500', Medium: 'text-amber-500', Hard: 'text-red-500' }
  return map[difficulty] || 'text-surface-500'
}

export function getPlatformLabel(platform) {
  return platform === 'leetcode' ? 'LeetCode' : 'GeeksForGeeks'
}

export function truncate(str, n = 60) {
  return str?.length > n ? str.slice(0, n) + '...' : str
}

export const DIFFICULTY_ORDER = { Easy: 1, Medium: 2, Hard: 3, School: 0, Basic: 0 }

export const TOPIC_GROUPS = {
  'Data Structures': ['Array', 'String', 'Linked List', 'Stack', 'Tree', 'Graph', 'Matrix', 'Heap (Priority Queue)', 'Trie'],
  Algorithms: ['Dynamic Programming', 'Greedy', 'Binary Search', 'Sorting', 'Backtracking', 'Divide and Conquer'],
  Techniques: ['Two Pointers', 'Sliding Window', 'Prefix Sum', 'Bit Manipulation', 'Hash Table', 'Union Find'],
  Graph: ['Depth-First Search', 'Breadth-First Search', 'Graph'],
}
