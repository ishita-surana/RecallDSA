module.exports = {
  PLATFORMS: {
    LEETCODE: 'leetcode',
    GFG: 'geeksforgeeks',
  },
  DIFFICULTY: {
    EASY: 'Easy',
    MEDIUM: 'Medium',
    HARD: 'Hard',
  },
  TOPICS: [
    'Array', 'String', 'Hash Table', 'Dynamic Programming',
    'Math', 'Sorting', 'Greedy', 'Depth-First Search',
    'Binary Search', 'Database', 'Breadth-First Search', 'Tree',
    'Matrix', 'Two Pointers', 'Bit Manipulation', 'Stack',
    'Heap (Priority Queue)', 'Graph', 'Prefix Sum', 'Simulation',
    'Design', 'Counting', 'Backtracking', 'Sliding Window',
    'Union Find', 'Linked List', 'Ordered Set', 'Recursion',
    'Trie', 'Binary Tree', 'Divide and Conquer',
  ],
  SPACED_REPETITION_INTERVALS: [1, 7, 30], // days
  CACHE_TTL: 3600, // 1 hour in seconds
  LC_GRAPHQL_URL: 'https://leetcode.com/graphql',
  GFG_API_URL: 'https://geeksforgeeks.org/api/v1/user',
  GROQ_MODEL: 'llama3-70b-8192',
};
