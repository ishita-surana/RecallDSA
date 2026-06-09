import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, BookOpen, Layers } from 'lucide-react'

const ALGORITHMS = [
  {
    category: 'Sorting',
    color: 'from-blue-500 to-blue-700',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-700 dark:text-blue-400',
    cards: [
      { name: 'Bubble Sort', complexity: 'O(n²)', space: 'O(1)', description: 'Repeatedly swaps adjacent elements if they are in wrong order. Simple but inefficient for large data.', tip: 'Best case O(n) when array is already sorted with early exit.' },
      { name: 'Selection Sort', complexity: 'O(n²)', space: 'O(1)', description: 'Finds the minimum element and places it at the beginning each pass. Minimizes number of swaps.', tip: 'Exactly n-1 swaps — useful when write ops are expensive.' },
      { name: 'Insertion Sort', complexity: 'O(n²)', space: 'O(1)', description: 'Builds sorted array one element at a time by inserting each element into its correct position.', tip: 'Excellent for nearly-sorted arrays (O(n) in best case).' },
      { name: 'Merge Sort', complexity: 'O(n log n)', space: 'O(n)', description: 'Divide and conquer: split array into halves, sort each, merge. Stable sort.', tip: 'Preferred for linked lists; guarantees O(n log n) always.' },
      { name: 'Quick Sort', complexity: 'O(n log n) avg', space: 'O(log n)', description: 'Pick a pivot, partition elements smaller/larger, recursively sort partitions.', tip: 'Worst case O(n²) with bad pivots. Randomized pivot mitigates this.' },
      { name: 'Heap Sort', complexity: 'O(n log n)', space: 'O(1)', description: 'Build a max-heap, then repeatedly extract max to get sorted order.', tip: 'In-place, not stable. Great when memory is limited.' },
      { name: 'Counting Sort', complexity: 'O(n + k)', space: 'O(k)', description: 'Count occurrences of each element value. Works only on integers in a known range.', tip: 'Blazing fast when k (range) is small. Linear time!' },
      { name: 'Radix Sort', complexity: 'O(d·(n+k))', space: 'O(n+k)', description: 'Sort digit by digit from least to most significant. Uses counting sort as subroutine.', tip: 'Efficient for large integers or fixed-length strings.' },
    ],
  },
  {
    category: 'Searching',
    color: 'from-emerald-500 to-emerald-700',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    border: 'border-emerald-200 dark:border-emerald-800',
    text: 'text-emerald-700 dark:text-emerald-400',
    cards: [
      { name: 'Linear Search', complexity: 'O(n)', space: 'O(1)', description: 'Scan each element one by one until found. Works on unsorted data.', tip: 'Only option for unsorted or linked-list data.' },
      { name: 'Binary Search', complexity: 'O(log n)', space: 'O(1)', description: 'Halve the search space each step by comparing to the middle. Requires sorted array.', tip: 'Think of it for any monotone predicate — not just sorted arrays!' },
      { name: 'Jump Search', complexity: 'O(√n)', space: 'O(1)', description: 'Jump ahead by √n steps, then linear search in the block. Sorted array required.', tip: 'Better than linear but worse than binary; good for sequential read media.' },
      { name: 'Interpolation Search', complexity: 'O(log log n)', space: 'O(1)', description: 'Estimate position using value interpolation. Works best on uniformly distributed sorted data.', tip: 'Can degrade to O(n) for non-uniform data.' },
      { name: 'Exponential Search', complexity: 'O(log n)', space: 'O(1)', description: 'Find range where element exists by doubling index, then binary search within range.', tip: 'Great for unbounded or infinite sorted arrays.' },
    ],
  },
  {
    category: 'Dynamic Programming',
    color: 'from-violet-500 to-violet-700',
    bg: 'bg-violet-50 dark:bg-violet-900/20',
    border: 'border-violet-200 dark:border-violet-800',
    text: 'text-violet-700 dark:text-violet-400',
    cards: [
      { name: 'Memoization (Top-Down)', complexity: 'Varies', space: 'O(n)', description: 'Recursive solution + cache results. Only computes each subproblem once.', tip: 'Start with brute force recursion, then cache. Easier to reason about.' },
      { name: 'Tabulation (Bottom-Up)', complexity: 'Varies', space: 'O(n)', description: 'Fill a DP table iteratively from base cases up to answer.', tip: 'Better space optimization — often only need last 1–2 rows.' },
      { name: 'Knapsack (0/1)', complexity: 'O(n·W)', space: 'O(n·W)', description: 'Choose items to maximize value without exceeding weight capacity. Each item used at most once.', tip: 'Classic 2D DP. Space-optimize to 1D by iterating weight in reverse.' },
      { name: 'Longest Common Subsequence', complexity: 'O(m·n)', space: 'O(m·n)', description: 'Find longest subsequence common to two strings (not necessarily contiguous).', tip: 'LCS ≠ LCS of strings. Substring requires contiguous — that\'s a different DP.' },
      { name: 'Longest Increasing Subsequence', complexity: 'O(n log n)', space: 'O(n)', description: 'Find longest strictly increasing subsequence in an array.', tip: 'O(n²) DP is straightforward; O(n log n) uses patience sorting / binary search.' },
      { name: 'Edit Distance', complexity: 'O(m·n)', space: 'O(m·n)', description: 'Min operations (insert, delete, replace) to convert one string to another.', tip: 'Used in autocorrect, diff tools, bioinformatics.' },
      { name: 'Coin Change', complexity: 'O(n·amount)', space: 'O(amount)', description: 'Minimum coins needed to make a sum. Unbounded knapsack variant.', tip: 'Initialize dp array to Infinity, except dp[0]=0.' },
    ],
  },
  {
    category: 'Graph Algorithms',
    color: 'from-amber-500 to-amber-700',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-800',
    text: 'text-amber-700 dark:text-amber-400',
    cards: [
      { name: 'BFS', complexity: 'O(V + E)', space: 'O(V)', description: 'Explore all neighbours at current depth before moving deeper. Uses a queue.', tip: 'BFS gives shortest path in unweighted graphs.' },
      { name: 'DFS', complexity: 'O(V + E)', space: 'O(V)', description: 'Explore as far as possible down one branch before backtracking. Uses a stack (or recursion).', tip: 'Use DFS for: cycle detection, topological sort, connected components.' },
      { name: "Dijkstra's", complexity: 'O((V+E) log V)', space: 'O(V)', description: 'Shortest path from a source in a graph with non-negative weights. Uses a min-heap.', tip: 'Fails with negative edges — use Bellman-Ford instead.' },
      { name: 'Bellman-Ford', complexity: 'O(V·E)', space: 'O(V)', description: 'Shortest paths allowing negative edges. Detects negative weight cycles.', tip: 'Run V-1 iterations; if further relaxation occurs on Vth, negative cycle exists.' },
      { name: 'Floyd-Warshall', complexity: 'O(V³)', space: 'O(V²)', description: 'All-pairs shortest paths. DP over intermediate vertices.', tip: 'Great for dense graphs or when you need all-pairs distances.' },
      { name: "Kruskal's (MST)", complexity: 'O(E log E)', space: 'O(V)', description: 'Build MST by adding cheapest edge that doesn\'t form a cycle. Uses Union-Find.', tip: 'Sort edges first. Use DSU to detect cycles efficiently.' },
      { name: "Prim's (MST)", complexity: 'O(E log V)', space: 'O(V)', description: 'Build MST by greedily adding the cheapest edge connecting tree to non-tree vertex.', tip: 'Better for dense graphs; Kruskal better for sparse.' },
      { name: 'Topological Sort', complexity: 'O(V + E)', space: 'O(V)', description: 'Linear ordering of vertices where every edge goes from earlier to later. Only for DAGs.', tip: 'Use Kahn\'s algorithm (BFS) or DFS with finish-time ordering.' },
    ],
  },
  {
    category: 'Tree Algorithms',
    color: 'from-rose-500 to-rose-700',
    bg: 'bg-rose-50 dark:bg-rose-900/20',
    border: 'border-rose-200 dark:border-rose-800',
    text: 'text-rose-700 dark:text-rose-400',
    cards: [
      { name: 'Inorder Traversal', complexity: 'O(n)', space: 'O(h)', description: 'Left → Root → Right. Gives sorted output for a BST.', tip: 'Use Morris traversal for O(1) space inorder.' },
      { name: 'Preorder Traversal', complexity: 'O(n)', space: 'O(h)', description: 'Root → Left → Right. Useful for copying/serializing a tree.', tip: 'Preorder of BST can reconstruct the tree.' },
      { name: 'Postorder Traversal', complexity: 'O(n)', space: 'O(h)', description: 'Left → Right → Root. Used for deleting nodes, evaluating expression trees.', tip: 'Process children before parent — good for cleanup tasks.' },
      { name: 'Level Order (BFS)', complexity: 'O(n)', space: 'O(n)', description: 'Visit nodes level by level. Uses a queue.', tip: 'Key for: zigzag traversal, right-side view, max width problems.' },
      { name: 'Binary Search Tree Ops', complexity: 'O(h)', space: 'O(h)', description: 'Insert/search/delete in O(h) where h is height. Balanced BST: h = O(log n).', tip: 'Unbalanced BST degrades to O(n). Use AVL or Red-Black for guaranteed balance.' },
      { name: 'Lowest Common Ancestor', complexity: 'O(n)', space: 'O(h)', description: 'Find deepest node that is ancestor of both given nodes.', tip: 'For BST: if both < root go left, if both > root go right, else root is LCA.' },
      { name: 'Segment Tree', complexity: 'O(log n)', space: 'O(n)', description: 'Supports range queries (sum, min, max) and point updates in O(log n).', tip: 'Build in O(n), query/update in O(log n). Use lazy propagation for range updates.' },
    ],
  },
  {
    category: 'Divide & Conquer',
    color: 'from-cyan-500 to-cyan-700',
    bg: 'bg-cyan-50 dark:bg-cyan-900/20',
    border: 'border-cyan-200 dark:border-cyan-800',
    text: 'text-cyan-700 dark:text-cyan-400',
    cards: [
      { name: 'Binary Search', complexity: 'O(log n)', space: 'O(1)', description: 'Classic D&C: divide search space in half each step.', tip: 'Template: lo=0, hi=n-1, mid=(lo+hi)//2, adjust lo/hi by condition.' },
      { name: 'Merge Sort', complexity: 'O(n log n)', space: 'O(n)', description: 'Split array in half, sort recursively, merge sorted halves.', tip: 'Key insight: merging two sorted arrays is O(n).' },
      { name: 'Quick Select', complexity: 'O(n) avg', space: 'O(log n)', description: 'Find k-th smallest element without full sort. Partition like quicksort.', tip: 'Used for median-of-medians. Worst case O(n²) with bad pivots.' },
      { name: 'Strassen Matrix Mult', complexity: 'O(n^2.807)', space: 'O(n²)', description: 'Multiply n×n matrices using only 7 multiplications instead of 8.', tip: 'Conceptually important but constant factors make it slower in practice for small n.' },
      { name: 'Karatsuba Multiplication', complexity: 'O(n^1.585)', space: 'O(n)', description: 'Multiply large integers faster than grade-school O(n²) method.', tip: 'Foundation for fast polynomial multiplication.' },
    ],
  },
  {
    category: 'Greedy Algorithms',
    color: 'from-orange-500 to-orange-700',
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    border: 'border-orange-200 dark:border-orange-800',
    text: 'text-orange-700 dark:text-orange-400',
    cards: [
      { name: 'Activity Selection', complexity: 'O(n log n)', space: 'O(1)', description: 'Select max number of non-overlapping activities. Sort by end time, greedily pick earliest finishing.', tip: 'Proving greedy correctness: exchange argument — swapping never improves solution.' },
      { name: 'Huffman Coding', complexity: 'O(n log n)', space: 'O(n)', description: 'Build optimal prefix-free code by greedily merging two lowest-frequency symbols.', tip: 'Uses a min-heap. Foundation of lossless compression (ZIP, GZIP).' },
      { name: 'Fractional Knapsack', complexity: 'O(n log n)', space: 'O(1)', description: 'Take fractions of items. Sort by value/weight ratio, greedily fill capacity.', tip: 'Unlike 0/1 Knapsack — greedy works here because fractions are allowed.' },
      { name: 'Jump Game', complexity: 'O(n)', space: 'O(1)', description: 'Track the furthest reachable index. Greedily update max reach at each step.', tip: 'Key insight: if you can reach index i, you can reach any index ≤ maxReach.' },
      { name: "Dijkstra's (Greedy)", complexity: 'O((V+E) log V)', space: 'O(V)', description: 'Greedily pick the unvisited vertex with smallest tentative distance.', tip: 'Greedy choice property holds because edge weights are non-negative.' },
    ],
  },
  {
    category: 'Backtracking',
    color: 'from-pink-500 to-pink-700',
    bg: 'bg-pink-50 dark:bg-pink-900/20',
    border: 'border-pink-200 dark:border-pink-800',
    text: 'text-pink-700 dark:text-pink-400',
    cards: [
      { name: 'N-Queens', complexity: 'O(n!)', space: 'O(n)', description: 'Place N queens on NxN board so none attack each other. Try each column, backtrack on conflict.', tip: 'Use sets for row/col/diagonal tracking for O(1) conflict checks.' },
      { name: 'Sudoku Solver', complexity: 'O(9^m)', space: 'O(m)', description: 'Fill empty cells 1-9, backtrack when a cell has no valid choice.', tip: 'm is number of empty cells. Constraint propagation dramatically prunes search.' },
      { name: 'Permutations', complexity: 'O(n·n!)', space: 'O(n)', description: 'Generate all permutations by swapping elements and recursing.', tip: 'Use a visited array or swap-in-place to avoid extra space.' },
      { name: 'Subsets / Power Set', complexity: 'O(2^n)', space: 'O(n)', description: 'Generate all subsets. At each element, either include or exclude it.', tip: 'Bit manipulation approach: iterate 0 to 2^n-1, each bit represents inclusion.' },
      { name: 'Word Search', complexity: 'O(m·n·4^L)', space: 'O(L)', description: 'Find a word in a 2D grid of characters using DFS + backtracking.', tip: 'Mark cell as visited before recursing, unmark after — avoids reusing cells.' },
    ],
  },
  {
    category: 'Two Pointers / Sliding Window',
    color: 'from-teal-500 to-teal-700',
    bg: 'bg-teal-50 dark:bg-teal-900/20',
    border: 'border-teal-200 dark:border-teal-800',
    text: 'text-teal-700 dark:text-teal-400',
    cards: [
      { name: 'Two Pointers', complexity: 'O(n)', space: 'O(1)', description: 'Use two indices moving toward or away from each other. Great for sorted arrays.', tip: 'Classic: 2-Sum in sorted array, container with most water, palindrome check.' },
      { name: 'Sliding Window (Fixed)', complexity: 'O(n)', space: 'O(1)', description: 'Maintain a window of fixed size k, slide it across. Add right element, remove left.', tip: 'Key: new_window = old_window - left_element + new_right_element.' },
      { name: 'Sliding Window (Variable)', complexity: 'O(n)', space: 'O(k)', description: 'Expand right pointer, shrink left when constraint violated. Track max/min window.', tip: 'Template: while(invalid) shrink left; update answer after each expand.' },
      { name: 'Fast & Slow Pointers', complexity: 'O(n)', space: 'O(1)', description: "Floyd's cycle detection: slow moves 1 step, fast moves 2. They meet iff cycle exists.", tip: 'Also useful for finding middle of linked list, detecting cycle start.' },
      { name: 'Dutch National Flag', complexity: 'O(n)', space: 'O(1)', description: '3-way partition: elements < pivot, = pivot, > pivot. Uses 3 pointers.', tip: 'Solves Sort Colors (LC 75). Key insight: mid tracks unsorted boundary.' },
    ],
  },
  {
    category: 'Bit Manipulation',
    color: 'from-indigo-500 to-indigo-700',
    bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    border: 'border-indigo-200 dark:border-indigo-800',
    text: 'text-indigo-700 dark:text-indigo-400',
    cards: [
      { name: 'AND / OR / XOR', complexity: 'O(1)', space: 'O(1)', description: 'Bitwise AND (&), OR (|), XOR (^). XOR of a number with itself is 0; with 0 is itself.', tip: 'XOR trick: find single number in array of duplicates in O(n) O(1).' },
      { name: 'Left / Right Shift', complexity: 'O(1)', space: 'O(1)', description: 'n << k multiplies by 2^k. n >> k divides by 2^k (floor).', tip: 'Check k-th bit: (n >> k) & 1. Set k-th bit: n | (1 << k).' },
      { name: 'Brian Kernighan', complexity: 'O(log n)', space: 'O(1)', description: 'n & (n-1) clears the lowest set bit. Count set bits by repeatedly clearing lowest.', tip: 'Count set bits in O(set bits) instead of O(log n) with n &= n-1 trick.' },
      { name: 'Power of Two Check', complexity: 'O(1)', space: 'O(1)', description: 'n is power of 2 iff n > 0 and (n & (n-1)) == 0.', tip: 'Power of 2 has exactly one set bit; subtracting 1 flips all lower bits.' },
      { name: 'Bit Masking (Subsets)', complexity: 'O(2^n)', space: 'O(1)', description: 'Enumerate all 2^n subsets by iterating mask from 0 to (1<<n)-1.', tip: 'Check if element i is in mask: (mask >> i) & 1. Used in bitmask DP.' },
    ],
  },
]

function FlashCard({ card, color }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div
      className="relative cursor-pointer"
      style={{ perspective: '1000px', height: '220px' }}
      onClick={() => setFlipped(f => !f)}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.5s cubic-bezier(0.4,0,0.2,1)',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front */}
        <div
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          className={`absolute inset-0 rounded-xl border p-5 flex flex-col justify-between bg-white dark:bg-surface-900 border-surface-200 dark:border-surface-800 shadow-sm`}
        >
          <div>
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r ${color} text-white mb-3`}>
              {card.name}
            </div>
            <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed line-clamp-4">
              {card.description}
            </p>
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="flex gap-2">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300">
                ⏱ {card.complexity}
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300">
                💾 {card.space}
              </span>
            </div>
            <span className="text-xs text-surface-400 dark:text-surface-500">Tap for tip →</span>
          </div>
        </div>

        {/* Back */}
        <div
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          className={`absolute inset-0 rounded-xl border p-5 flex flex-col justify-between bg-gradient-to-br ${color} text-white shadow-md`}
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
              💡 Key Insight
            </div>
            <p className="text-sm leading-relaxed font-medium">
              {card.tip}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/20 text-white">
              {card.complexity} · {card.space}
            </span>
            <span className="text-xs text-white/60">← Tap to flip back</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Algorithms() {
  const [activeCategory, setActiveCategory] = useState(null)
  const categories = activeCategory ? ALGORITHMS.filter(a => a.category === activeCategory) : ALGORITHMS

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-surface-900 dark:text-surface-100 flex items-center gap-2">
            <Layers size={20} className="text-blue-600" />
            Algorithm Flashcards
          </h1>
          <p className="text-xs text-surface-400 dark:text-surface-500 mt-0.5">
            {ALGORITHMS.reduce((s, c) => s + c.cards.length, 0)} cards across {ALGORITHMS.length} categories · Tap any card to reveal the key insight
          </p>
        </div>
        {activeCategory && (
          <button
            onClick={() => setActiveCategory(null)}
            className="flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            <ChevronLeft size={14} /> All Categories
          </button>
        )}
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory(null)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${!activeCategory ? 'bg-blue-600 text-white shadow' : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'}`}
        >
          All
        </button>
        {ALGORITHMS.map(a => (
          <button
            key={a.category}
            onClick={() => setActiveCategory(a.category === activeCategory ? null : a.category)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeCategory === a.category ? 'bg-blue-600 text-white shadow' : `${a.bg} ${a.text} border ${a.border}`}`}
          >
            {a.category}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      {categories.map(cat => (
        <div key={cat.category} className="space-y-3">
          <div className="flex items-center gap-2">
            <div className={`h-3 w-3 rounded-full bg-gradient-to-br ${cat.color}`} />
            <h2 className="text-sm font-bold text-surface-800 dark:text-surface-200">{cat.category}</h2>
            <span className="text-xs text-surface-400 dark:text-surface-500">{cat.cards.length} cards</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {cat.cards.map(card => (
              <FlashCard key={card.name} card={card} color={cat.color} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
