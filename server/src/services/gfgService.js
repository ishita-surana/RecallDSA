const axios = require('axios');
const { GFG_API_URL } = require('../config/constants');
const { normalizeDifficulty } = require('../utils/helpers');
const cache = require('./cacheService');

/**
 * Fetch GFG user profile and solved problems using unofficial API
 */
const fetchSolvedProblems = async (username) => {
  const cacheKey = `gfg:${username}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(`${GFG_API_URL}/${username}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'application/json',
      },
      timeout: 15000,
    });

    const data = response.data;

    if (!data || data.status === 'error') {
      throw new Error(`GeeksForGeeks user "${username}" not found`);
    }

    const solvedStats = data.info?.codingScore || {};
    const problems = [];

    // Parse solved stats by difficulty
    const difficultyMap = {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      school: 'Easy',
      basic: 'Easy',
    };

    // GFG API returns problem counts, not individual problems
    // Build placeholder entries from what's available
    if (data.solvedStats) {
      const categories = ['school', 'basic', 'easy', 'medium', 'hard'];
      categories.forEach((cat) => {
        const catData = data.solvedStats[cat];
        if (catData && catData.questions) {
          catData.questions.forEach((q) => {
            problems.push({
              title: q.question,
              titleSlug: q.question
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, ''),
              difficulty: difficultyMap[cat] || 'Medium',
              tags: [],
              platform: 'geeksforgeeks',
              url: `https://practice.geeksforgeeks.org/problems/${q.question
                .toLowerCase()
                .replace(/\s+/g, '-')}/1`,
              problemId: q.question,
              solvedAt: null,
            });
          });
        }
      });
    }

    cache.set(cacheKey, problems, 3600);
    return problems;
  } catch (error) {
    if (error.response?.status === 404 || error.response?.status === 400) {
      throw new Error(`GeeksForGeeks user "${username}" not found`);
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error('GeeksForGeeks API timed out. Please try again.');
    }
    throw new Error(`Failed to fetch GFG data: ${error.message}`);
  }
};

/**
 * Fetch user stats summary
 */
const fetchUserStats = async (username) => {
  const cacheKey = `gfg:stats:${username}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const response = await axios.get(`${GFG_API_URL}/${username}`, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    timeout: 15000,
  });

  const data = response.data;
  if (!data || data.status === 'error') {
    throw new Error(`GeeksForGeeks user "${username}" not found`);
  }

  const result = {
    school: data.solvedStats?.school?.count || 0,
    basic: data.solvedStats?.basic?.count || 0,
    easy: data.solvedStats?.easy?.count || 0,
    medium: data.solvedStats?.medium?.count || 0,
    hard: data.solvedStats?.hard?.count || 0,
    codingScore: data.info?.codingScore || 0,
  };

  cache.set(cacheKey, result, 3600);
  return result;
};

module.exports = { fetchSolvedProblems, fetchUserStats };
