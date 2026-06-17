export const TOP_QUESTIONS = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Arrays & Hashing',
    pattern: 'Hash Map',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    approach: 'Use a hash map to store each element and its index. For each element, check if (target - element) exists in the map.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    mistakes: [
      'Using the same element twice (i.e., num[i] + num[i] = target)',
      'Returning values instead of indices',
      'Not checking if complement exists before inserting into map',
    ],
    cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> map; // val -> index
        
        for (int i = 0; i < nums.size(); i++) {
            int complement = target - nums[i];
            
            // ⚠️ MISTAKE: Check FIRST, then insert
            // If you insert first, same index can match itself
            if (map.count(complement)) {
                return {map[complement], i};
            }
            map[nums[i]] = i; // insert AFTER checking
        }
        return {};
    }
};`,
    java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>(); // val -> index
        
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            
            // ⚠️ MISTAKE: Check FIRST, then insert
            if (map.containsKey(complement)) {
                return new int[]{map.get(complement), i};
            }
            map.put(nums[i], i); // insert AFTER checking
        }
        return new int[]{};
    }
}`,
    highlightLines: {
      cpp: [6, 10, 13],
      java: [5, 9, 12],
    },
  },
  {
    id: 2,
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    category: 'Arrays & Hashing',
    pattern: 'Sliding Window',
    description: 'Find the maximum profit from buying and selling a stock once. You cannot sell before you buy.',
    approach: 'Track the minimum price seen so far and compute profit at each step.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    mistakes: [
      'Allowing selling before buying (wrong order of min/max tracking)',
      'Initializing profit to 0 but forgetting no-transaction is valid',
      'Using two nested loops — O(n²) is too slow',
    ],
    cpp: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int minPrice = INT_MAX; // ⚠️ Init to MAX, not 0
        int maxProfit = 0;
        
        for (int price : prices) {
            // ⚠️ Update minPrice BEFORE computing profit
            minPrice = min(minPrice, price);
            maxProfit = max(maxProfit, price - minPrice);
        }
        return maxProfit;
    }
};`,
    java: `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE; // ⚠️ Init to MAX, not 0
        int maxProfit = 0;
        
        for (int price : prices) {
            // ⚠️ Update minPrice BEFORE computing profit
            minPrice = Math.min(minPrice, price);
            maxProfit = Math.max(maxProfit, price - minPrice);
        }
        return maxProfit;
    }
}`,
  },
  {
    id: 3,
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    category: 'Stack',
    pattern: 'Stack',
    description: 'Given a string s of brackets, determine if it is valid. Opening brackets must be closed by the same type in correct order.',
    approach: 'Push opening brackets onto stack. On closing bracket, check if top of stack matches.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    mistakes: [
      'Not checking if stack is empty before popping',
      'Forgetting to check stack is empty at the END (unclosed brackets remain)',
      'Using charAt vs just iterating — both fine but charAt is safer',
    ],
    cpp: `class Solution {
public:
    bool isValid(string s) {
        stack<char> st;
        
        for (char c : s) {
            if (c == '(' || c == '{' || c == '[') {
                st.push(c);
            } else {
                // ⚠️ MUST check stack is non-empty before top()
                if (st.empty()) return false;
                
                char top = st.top(); st.pop();
                if (c == ')' && top != '(') return false;
                if (c == '}' && top != '{') return false;
                if (c == ']' && top != '[') return false;
            }
        }
        // ⚠️ Stack must be empty — unmatched opening brackets fail
        return st.empty();
    }
};`,
    java: `class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') {
                stack.push(c);
            } else {
                // ⚠️ MUST check stack is non-empty before peek()
                if (stack.isEmpty()) return false;
                
                char top = stack.pop();
                if (c == ')' && top != '(') return false;
                if (c == '}' && top != '{') return false;
                if (c == ']' && top != '[') return false;
            }
        }
        // ⚠️ Stack must be empty — unmatched opening brackets fail
        return stack.isEmpty();
    }
}`,
  },
  {
    id: 4,
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    category: 'Linked List',
    pattern: 'Two Pointers',
    description: 'Merge two sorted linked lists and return the merged list (sorted).',
    approach: 'Use a dummy node to simplify edge cases. Compare heads and attach smaller node.',
    timeComplexity: 'O(m + n)',
    spaceComplexity: 'O(1)',
    mistakes: [
      'Forgetting the dummy node — makes edge cases complex',
      'Not appending the remaining list after one is exhausted',
      'Modifying original node values instead of relinking',
    ],
    cpp: `class Solution {
public:
    ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
        // ⚠️ Dummy node simplifies head assignment
        ListNode dummy(0);
        ListNode* curr = &dummy;
        
        while (l1 && l2) {
            if (l1->val <= l2->val) {
                curr->next = l1;
                l1 = l1->next;
            } else {
                curr->next = l2;
                l2 = l2->next;
            }
            curr = curr->next;
        }
        // ⚠️ Attach remaining list — don't loop, just link
        curr->next = l1 ? l1 : l2;
        return dummy.next;
    }
};`,
    java: `class Solution {
    public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        // ⚠️ Dummy node simplifies head assignment
        ListNode dummy = new ListNode(0);
        ListNode curr = dummy;
        
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) {
                curr.next = l1;
                l1 = l1.next;
            } else {
                curr.next = l2;
                l2 = l2.next;
            }
            curr = curr.next;
        }
        // ⚠️ Attach remaining list — don't loop, just link
        curr.next = (l1 != null) ? l1 : l2;
        return dummy.next;
    }
}`,
  },
  {
    id: 5,
    title: 'Maximum Subarray (Kadane\'s)',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    pattern: 'Kadane\'s Algorithm',
    description: 'Find the contiguous subarray with the largest sum.',
    approach: 'Keep a running sum. If it goes negative, reset to 0. Track maximum seen so far.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    mistakes: [
      'Initializing maxSum to 0 — fails when all elements are negative',
      'Resetting current sum to 0 instead of current element after negative',
      'Off-by-one when tracking subarray start/end (if needed)',
    ],
    cpp: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        // ⚠️ Init to nums[0], NOT 0 (handles all-negative arrays)
        int maxSum = nums[0];
        int currSum = nums[0];
        
        for (int i = 1; i < nums.size(); i++) {
            // ⚠️ If currSum is negative, start fresh from nums[i]
            currSum = max(nums[i], currSum + nums[i]);
            maxSum = max(maxSum, currSum);
        }
        return maxSum;
    }
};`,
    java: `class Solution {
    public int maxSubArray(int[] nums) {
        // ⚠️ Init to nums[0], NOT 0 (handles all-negative arrays)
        int maxSum = nums[0];
        int currSum = nums[0];
        
        for (int i = 1; i < nums.length; i++) {
            // ⚠️ If currSum is negative, start fresh from nums[i]
            currSum = Math.max(nums[i], currSum + nums[i]);
            maxSum = Math.max(maxSum, currSum);
        }
        return maxSum;
    }
}`,
  },
  {
    id: 6,
    title: 'Binary Search',
    difficulty: 'Easy',
    category: 'Binary Search',
    pattern: 'Binary Search',
    description: 'Search for target in a sorted array. Return its index, or -1 if not found.',
    approach: 'Maintain lo and hi pointers. Compute mid and eliminate half the search space each step.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    mistakes: [
      'Integer overflow: use mid = lo + (hi - lo) / 2, NOT (lo + hi) / 2',
      'Infinite loop: wrong condition (< vs <=) or wrong boundary update',
      'Off-by-one: when to use hi = mid vs hi = mid - 1',
    ],
    cpp: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = nums.size() - 1;
        
        while (lo <= hi) { // ⚠️ Use <= not <
            // ⚠️ OVERFLOW-SAFE mid calculation
            int mid = lo + (hi - lo) / 2;
            
            if (nums[mid] == target) return mid;
            else if (nums[mid] < target) lo = mid + 1; // ⚠️ mid+1, not mid
            else hi = mid - 1;                          // ⚠️ mid-1, not mid
        }
        return -1;
    }
};`,
    java: `class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        
        while (lo <= hi) { // ⚠️ Use <= not <
            // ⚠️ OVERFLOW-SAFE mid calculation
            int mid = lo + (hi - lo) / 2;
            
            if (nums[mid] == target) return mid;
            else if (nums[mid] < target) lo = mid + 1; // ⚠️ mid+1, not mid
            else hi = mid - 1;                          // ⚠️ mid-1, not mid
        }
        return -1;
    }
}`,
  },
  {
    id: 7,
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    category: 'Linked List',
    pattern: 'Iterative / Recursive',
    description: 'Reverse a singly linked list.',
    approach: 'Use three pointers: prev, curr, next. Reverse links one by one.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    mistakes: [
      'Losing next pointer before reversing (must save next first)',
      'Not initializing prev to nullptr/null',
      'Returning curr instead of prev after the loop',
    ],
    cpp: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr; // ⚠️ Init prev to null
        ListNode* curr = head;
        
        while (curr) {
            ListNode* next = curr->next; // ⚠️ Save next BEFORE reversing
            curr->next = prev;           // Reverse the link
            prev = curr;                 // Move prev forward
            curr = next;                 // Move curr forward
        }
        return prev; // ⚠️ Return prev, NOT curr (curr is null)
    }
};`,
    java: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null; // ⚠️ Init prev to null
        ListNode curr = head;
        
        while (curr != null) {
            ListNode next = curr.next; // ⚠️ Save next BEFORE reversing
            curr.next = prev;           // Reverse the link
            prev = curr;                // Move prev forward
            curr = next;                // Move curr forward
        }
        return prev; // ⚠️ Return prev, NOT curr (curr is null)
    }
}`,
  },
  {
    id: 8,
    title: 'Number of Islands',
    difficulty: 'Medium',
    category: 'Graph',
    pattern: 'BFS / DFS',
    description: 'Given a 2D grid of \'1\'s (land) and \'0\'s (water), count the number of islands.',
    approach: 'DFS/BFS from each unvisited land cell. Sink visited cells to avoid revisiting.',
    timeComplexity: 'O(m × n)',
    spaceComplexity: 'O(m × n)',
    mistakes: [
      'Not marking cells as visited before recursing — causes infinite loop',
      'Forgetting bounds check before accessing grid[r][c]',
      'Using 8 directions instead of 4 (only up/down/left/right for islands)',
    ],
    cpp: `class Solution {
    void dfs(vector<vector<char>>& grid, int r, int c) {
        int rows = grid.size(), cols = grid[0].size();
        // ⚠️ Bounds check + water check FIRST
        if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] != '1')
            return;
        
        grid[r][c] = '0'; // ⚠️ Sink/mark BEFORE recursing to avoid revisit
        dfs(grid, r+1, c);
        dfs(grid, r-1, c);
        dfs(grid, r, c+1);
        dfs(grid, r, c-1);
    }
public:
    int numIslands(vector<vector<char>>& grid) {
        int count = 0;
        for (int r = 0; r < grid.size(); r++)
            for (int c = 0; c < grid[0].size(); c++)
                if (grid[r][c] == '1') { dfs(grid, r, c); count++; }
        return count;
    }
};`,
    java: `class Solution {
    private void dfs(char[][] grid, int r, int c) {
        int rows = grid.length, cols = grid[0].length;
        // ⚠️ Bounds check + water check FIRST
        if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] != '1')
            return;
        
        grid[r][c] = '0'; // ⚠️ Sink/mark BEFORE recursing to avoid revisit
        dfs(grid, r+1, c);
        dfs(grid, r-1, c);
        dfs(grid, r, c+1);
        dfs(grid, r, c-1);
    }
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                if (grid[r][c] == '1') { dfs(grid, r, c); count++; }
        return count;
    }
}`,
  },
  {
    id: 9,
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    category: 'Dynamic Programming',
    pattern: 'Fibonacci DP',
    description: 'You can climb 1 or 2 steps at a time. Count distinct ways to climb n stairs.',
    approach: 'dp[n] = dp[n-1] + dp[n-2]. This is Fibonacci. Space-optimize to two variables.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    mistakes: [
      'Base case: dp[1] = 1, dp[2] = 2 (not 1 and 1)',
      'Using full dp array when only last 2 values are needed',
      'Confusing index starting at 0 vs 1',
    ],
    cpp: `class Solution {
public:
    int climbStairs(int n) {
        if (n <= 2) return n; // ⚠️ Handle base cases: n=1→1, n=2→2
        
        int prev2 = 1, prev1 = 2; // ⚠️ Seed with dp[1] and dp[2]
        for (int i = 3; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
};`,
    java: `class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n; // ⚠️ Handle base cases: n=1→1, n=2→2
        
        int prev2 = 1, prev1 = 2; // ⚠️ Seed with dp[1] and dp[2]
        for (int i = 3; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`,
  },
  {
    id: 10,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    category: 'Sliding Window',
    pattern: 'Sliding Window + Hash Map',
    description: 'Find the length of the longest substring without repeating characters.',
    approach: 'Sliding window with a set. Expand right; when duplicate found, shrink left.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(m,n))',
    mistakes: [
      'Not moving left pointer correctly (should jump to lastIndex + 1)',
      'Forgetting to update the character\'s last seen index in the map',
      'Moving left pointer backwards — it should only move forward',
    ],
    cpp: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_map<char, int> lastIndex; // char -> last seen index
        int maxLen = 0, left = 0;
        
        for (int right = 0; right < s.size(); right++) {
            // ⚠️ If char was seen AND is within current window
            if (lastIndex.count(s[right]) && lastIndex[s[right]] >= left) {
                left = lastIndex[s[right]] + 1; // ⚠️ Jump left past duplicate
            }
            lastIndex[s[right]] = right; // ⚠️ Always update index
            maxLen = max(maxLen, right - left + 1);
        }
        return maxLen;
    }
};`,
    java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> lastIndex = new HashMap<>(); // char -> last seen index
        int maxLen = 0, left = 0;
        
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            // ⚠️ If char was seen AND is within current window
            if (lastIndex.containsKey(c) && lastIndex.get(c) >= left) {
                left = lastIndex.get(c) + 1; // ⚠️ Jump left past duplicate
            }
            lastIndex.put(c, right); // ⚠️ Always update index
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}`,
  },
  {
    id: 11,
    title: 'LRU Cache',
    difficulty: 'Medium',
    category: 'Design',
    pattern: 'HashMap + Doubly Linked List',
    description: 'Design an LRU cache with get and put operations in O(1) time.',
    approach: 'Combine a HashMap for O(1) lookup with a Doubly Linked List for O(1) order tracking.',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(capacity)',
    mistakes: [
      'Using a singly linked list — you need O(1) removal, so doubly linked',
      'Forgetting to update order on GET (not just PUT)',
      'Not evicting before inserting when at capacity',
    ],
    cpp: `class LRUCache {
    int cap;
    list<pair<int,int>> dll; // doubly linked list: {key, val}
    unordered_map<int, list<pair<int,int>>::iterator> map; // key -> iterator
public:
    LRUCache(int capacity) : cap(capacity) {}
    
    int get(int key) {
        if (!map.count(key)) return -1;
        // ⚠️ Move to front on GET (mark as recently used)
        dll.splice(dll.begin(), dll, map[key]);
        return map[key]->second;
    }
    
    void put(int key, int value) {
        if (map.count(key)) {
            map[key]->second = value;
            dll.splice(dll.begin(), dll, map[key]); // ⚠️ Update order
            return;
        }
        if (dll.size() == cap) {
            // ⚠️ Evict LRU (back of list) BEFORE inserting
            map.erase(dll.back().first);
            dll.pop_back();
        }
        dll.push_front({key, value});
        map[key] = dll.begin();
    }
};`,
    java: `class LRUCache {
    private int cap;
    private Map<Integer, Integer> map;  // LinkedHashMap maintains insertion order
    
    public LRUCache(int capacity) {
        cap = capacity;
        // ⚠️ accessOrder=true makes it LRU order automatically
        map = new LinkedHashMap<>(capacity, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry eldest) {
                return size() > cap; // ⚠️ Auto-evict LRU entry
            }
        };
    }
    
    public int get(int key) {
        // ⚠️ LinkedHashMap moves accessed entry to end (most recent)
        return map.getOrDefault(key, -1);
    }
    
    public void put(int key, int value) {
        map.put(key, value); // ⚠️ LinkedHashMap handles order + eviction
    }
}`,
  },
  {
    id: 12,
    title: 'Find Median from Data Stream',
    difficulty: 'Hard',
    category: 'Heap',
    pattern: 'Two Heaps',
    description: 'Design a data structure that supports adding numbers and finding the median in O(log n) and O(1) time.',
    approach: 'Use two heaps: a max-heap for lower half and min-heap for upper half. Balance them.',
    timeComplexity: 'O(log n) add, O(1) find',
    spaceComplexity: 'O(n)',
    mistakes: [
      'Not balancing the heaps after each insertion',
      'Max-heap in Java needs negation trick (PriorityQueue is min by default)',
      'Finding median when sizes differ: return top of the larger heap',
    ],
    cpp: `class MedianFinder {
    priority_queue<int> maxHeap;           // lower half (max on top)
    priority_queue<int,vector<int>,greater<int>> minHeap; // upper half
public:
    void addNum(int num) {
        maxHeap.push(num); // Push to lower half first
        
        // ⚠️ Ensure max of lower <= min of upper
        if (!minHeap.empty() && maxHeap.top() > minHeap.top()) {
            minHeap.push(maxHeap.top()); maxHeap.pop();
        }
        // ⚠️ Balance: sizes differ by at most 1
        if (maxHeap.size() > minHeap.size() + 1) {
            minHeap.push(maxHeap.top()); maxHeap.pop();
        } else if (minHeap.size() > maxHeap.size()) {
            maxHeap.push(minHeap.top()); minHeap.pop();
        }
    }
    double findMedian() {
        if (maxHeap.size() == minHeap.size())
            return (maxHeap.top() + minHeap.top()) / 2.0; // ⚠️ use 2.0 not 2
        return maxHeap.top();
    }
};`,
    java: `class MedianFinder {
    // ⚠️ Java PriorityQueue is MIN-heap by default
    // For max-heap, negate values OR use Collections.reverseOrder()
    PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
    PriorityQueue<Integer> minHeap = new PriorityQueue<>();
    
    public void addNum(int num) {
        maxHeap.offer(num);
        
        // ⚠️ Ensure max of lower <= min of upper
        if (!minHeap.isEmpty() && maxHeap.peek() > minHeap.peek()) {
            minHeap.offer(maxHeap.poll());
        }
        // ⚠️ Balance heaps
        if (maxHeap.size() > minHeap.size() + 1)
            minHeap.offer(maxHeap.poll());
        else if (minHeap.size() > maxHeap.size())
            maxHeap.offer(minHeap.poll());
    }
    
    public double findMedian() {
        if (maxHeap.size() == minHeap.size())
            return (maxHeap.peek() + minHeap.peek()) / 2.0; // ⚠️ use 2.0
        return maxHeap.peek();
    }
}`,
  },
]

export const CATEGORIES = ['All', ...new Set(TOP_QUESTIONS.map(q => q.category))]
export const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard']
