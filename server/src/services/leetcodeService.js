const axios = require('axios');
const { LC_GRAPHQL_URL } = require('../config/constants');
const { normalizeDifficulty } = require('../utils/helpers');
const cache = require('./cacheService');
const { sleep } = require('../utils/helpers');

// ─── GraphQL Queries ──────────────────────────────────────────────────────────

/** Get total solved count per difficulty */
const USER_STATS_QUERY = `
  query userSolvedProblems($username: String!) {
    matchedUser(username: $username) {
      username
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`;

/**
 * LeetCode's public API accepts limit up to ~2500 for this query.
 * No offset parameter is documented, but high limits work for most users.
 */
const AC_SUBMISSIONS_QUERY = `
  query recentAcSubmissions($username: String!, $limit: Int!) {
    recentAcSubmissionList(username: $username, limit: $limit) {
      id
      title
      titleSlug
      timestamp
    }
  }
`;

const PROBLEM_DETAIL_QUERY = `
  query getQuestionDetail($titleSlug: String!) {
    question(titleSlug: $titleSlug) {
      questionId
      title
      titleSlug
      difficulty
      topicTags {
        name
        slug
      }
    }
  }
`;

// ─── HTTP Helper ──────────────────────────────────────────────────────────────

const graphqlRequest = async (query, variables = {}, sessionCookie = '') => {
  const headers = {
    'Content-Type': 'application/json',
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
    Referer: 'https://leetcode.com',
    Origin: 'https://leetcode.com',
    'Accept-Language': 'en-US,en;q=0.9',
  };
  if (sessionCookie) {
    headers['Cookie'] = `LEETCODE_SESSION=${sessionCookie}`;
    headers['X-CSRFToken'] = 'dummy'; // required alongside cookie
  }
  const response = await axios.post(
    LC_GRAPHQL_URL,
    { query, variables },
    { headers, timeout: 30000 }
  );
  return response.data;
};

// ─── Fetch All Submissions ────────────────────────────────────────────────────

/**
 * Strategy:
 * 1. Get total solved count from user stats.
 * 2. Request ALL submissions in one shot with limit = totalSolved + buffer.
 *    LeetCode's public GraphQL allows limit up to ~2500.
 * 3. If that returns fewer than expected, retry in two large chunks.
 */
const fetchAllSubmissions = async (username, sessionCookie = '') => {
  // Step 1: get total solved
  let totalSolved = 100;
  try {
    const statsData = await graphqlRequest(USER_STATS_QUERY, { username }, sessionCookie);
    const acStats =
      statsData.data?.matchedUser?.submitStats?.acSubmissionNum || [];
    totalSolved =
      acStats.find((s) => s.difficulty === 'All')?.count ||
      acStats.reduce((sum, s) => sum + (s.count || 0), 0) ||
      100;
    console.log(`[LC] ${username} has solved ${totalSolved} problems`);
  } catch (e) {
    console.warn('[LC] Could not fetch stats, using fallback limit of 100');
  }

  // Step 2: With a session cookie, LC returns all submissions up to 2500.
  //         Without cookie, LC caps at 20 (hard server-side limit).
  const limit = sessionCookie
    ? Math.min(totalSolved + 50, 2500)
    : 20; // public API hard cap

  console.log(`[LC] Requesting ${limit} submissions for ${username} (cookie: ${sessionCookie ? 'yes' : 'no'})...`);

  try {
    const data = await graphqlRequest(AC_SUBMISSIONS_QUERY, { username, limit }, sessionCookie);
    const submissions = data.data?.recentAcSubmissionList || [];
    console.log(`[LC] Got ${submissions.length} submissions`);

    if (submissions.length > 0) {
      const seen = new Set();
      const unique = [];
      for (const sub of submissions) {
        if (!seen.has(sub.titleSlug)) {
          seen.add(sub.titleSlug);
          unique.push(sub);
        }
      }
      console.log(`[LC] ${unique.length} unique problems after dedup`);
      return unique;
    }
  } catch (err) {
    console.error('[LC] Fetch failed:', err.message);
  }

  return [];
};

// ─── Main Export: fetchSolvedProblems ─────────────────────────────────────────

const fetchSolvedProblems = async (username, sessionCookie = '') => {
  const cacheKey = `lc:${username}:${sessionCookie ? 'auth' : 'public'}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log(`[LC] Returning ${cached.length} cached problems for ${username}`);
    return cached;
  }

  try {
    const submissions = await fetchAllSubmissions(username, sessionCookie);

    if (submissions.length === 0) {
      throw new Error('User not found or profile is private');
    }

    console.log(`[LC] Fetching details for ${submissions.length} problems...`);

    // Fetch problem details in parallel batches (5 at a time)
    const problems = [];
    const BATCH = 5;

    for (let i = 0; i < submissions.length; i += BATCH) {
      const batch = submissions.slice(i, i + BATCH);
      const batchResults = await Promise.allSettled(
        batch.map(async (sub) => {
          const detailCacheKey = `lc:detail:${sub.titleSlug}`;
          let detail = cache.get(detailCacheKey);

          if (!detail) {
            try {
              const detailData = await graphqlRequest(PROBLEM_DETAIL_QUERY, {
                titleSlug: sub.titleSlug,
              });
              detail = detailData.data?.question;
              if (detail) cache.set(detailCacheKey, detail, 86400); // 24h cache
            } catch {
              detail = null;
            }
          }

          return {
            title: sub.title,
            titleSlug: sub.titleSlug,
            difficulty: normalizeDifficulty(detail?.difficulty || 'Medium'),
            tags: detail?.topicTags?.map((t) => t.name) || [],
            platform: 'leetcode',
            url: `https://leetcode.com/problems/${sub.titleSlug}/`,
            problemId: detail?.questionId || sub.id,
            solvedAt: sub.timestamp
              ? new Date(parseInt(sub.timestamp) * 1000)
              : null,
          };
        })
      );

      for (const r of batchResults) {
        if (r.status === 'fulfilled') problems.push(r.value);
      }

      // Rate-limit between batches to avoid 429
      if (i + BATCH < submissions.length) await sleep(150);
    }

    console.log(`[LC] Done! Returning ${problems.length} problems for ${username}`);
    cache.set(cacheKey, problems, 3600); // 1h cache
    return problems;
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error(`LeetCode user "${username}" not found`);
    }
    throw new Error(`Failed to fetch LeetCode data: ${error.message}`);
  }
};

// ─── User Stats ───────────────────────────────────────────────────────────────

const fetchUserStats = async (username) => {
  const cacheKey = `lc:stats:${username}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const data = await graphqlRequest(USER_STATS_QUERY, { username });

  if (!data.data?.matchedUser) {
    throw new Error(`LeetCode user "${username}" not found`);
  }

  const stats = data.data.matchedUser.submitStats.acSubmissionNum;
  const result = {
    easy: stats.find((s) => s.difficulty === 'Easy')?.count || 0,
    medium: stats.find((s) => s.difficulty === 'Medium')?.count || 0,
    hard: stats.find((s) => s.difficulty === 'Hard')?.count || 0,
    total: stats.find((s) => s.difficulty === 'All')?.count || 0,
  };

  cache.set(cacheKey, result, 3600);
  return result;
};

module.exports = { fetchSolvedProblems, fetchUserStats };
