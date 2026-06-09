/**
 * General utility helpers
 */

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const chunkArray = (arr, size) => {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
};

const normalizeDifficulty = (difficulty) => {
  const map = {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    school: 'Easy',
    basic: 'Easy',
  };
  return map[difficulty?.toLowerCase()] || 'Medium';
};

const safeParseJSON = (str) => {
  try {
    // Extract JSON from markdown code blocks if present
    const match = str.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    const jsonStr = match ? match[1] : str;
    return JSON.parse(jsonStr.trim());
  } catch {
    return null;
  }
};

module.exports = { slugify, sleep, chunkArray, normalizeDifficulty, safeParseJSON };
