const Groq = require('groq-sdk');
const { GROQ_MODEL } = require('../config/constants');
const { generateRevisionPrompt } = require('../utils/prompts');
const { safeParseJSON, sleep } = require('../utils/helpers');

let groqClient = null;

const getGroqClient = () => {
  if (!groqClient) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is not configured');
    }
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
};

/**
 * Generate AI revision notes for a single problem
 */
const generateNotes = async (problem, retries = 2) => {
  const prompt = generateRevisionPrompt(problem);

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const client = getGroqClient();
      const completion = await client.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          {
            role: 'system',
            content:
              'You are an expert DSA interview coach. Always respond with valid JSON only. No markdown, no explanation, just the JSON object.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 500,
        response_format: { type: 'json_object' },
      });

      const raw = completion.choices[0]?.message?.content?.trim();
      const parsed = safeParseJSON(raw);

      if (!parsed || !parsed.pattern) {
        throw new Error('Invalid AI response format');
      }

      return {
        pattern: parsed.pattern || '',
        approach: parsed.approach || '',
        keyInsight: parsed.keyInsight || '',
        timeComplexity: parsed.timeComplexity || '',
        spaceComplexity: parsed.spaceComplexity || '',
        commonMistake: parsed.commonMistake || '',
        generatedAt: new Date(),
        model: GROQ_MODEL,
      };
    } catch (error) {
      if (attempt === retries) {
        console.error(`AI generation failed for "${problem.title}":`, error.message);
        // Return fallback notes
        return generateFallbackNotes(problem);
      }
      await sleep(1000 * (attempt + 1)); // exponential backoff
    }
  }
};

/**
 * Fallback notes when AI is unavailable
 */
const generateFallbackNotes = (problem) => {
  const tagHints = {
    'Dynamic Programming': { pattern: 'Dynamic Programming', approach: 'Break problem into subproblems, store results to avoid recomputation.' },
    'Two Pointers': { pattern: 'Two Pointers', approach: 'Use two pointers moving toward each other or in the same direction.' },
    'Binary Search': { pattern: 'Binary Search', approach: 'Eliminate half the search space each iteration.' },
    'Sliding Window': { pattern: 'Sliding Window', approach: 'Maintain a window of elements, expand/shrink based on conditions.' },
    'Hash Table': { pattern: 'Hash Map / Hash Set', approach: 'Use hash map for O(1) lookups to reduce time complexity.' },
    Tree: { pattern: 'Tree Traversal', approach: 'Traverse the tree using DFS or BFS depending on the requirement.' },
    Graph: { pattern: 'Graph Traversal (BFS/DFS)', approach: 'Model as a graph and traverse using BFS for shortest path or DFS for exploration.' },
    'Linked List': { pattern: 'Linked List Manipulation', approach: 'Use pointer manipulation (fast/slow pointers or dummy nodes).' },
  };

  let hint = { pattern: 'General', approach: 'Analyze the problem constraints and choose appropriate data structure.' };
  for (const tag of problem.tags || []) {
    if (tagHints[tag]) { hint = tagHints[tag]; break; }
  }

  return {
    pattern: hint.pattern,
    approach: hint.approach,
    keyInsight: 'Review the problem constraints to identify the optimal approach.',
    timeComplexity: 'Depends on implementation',
    spaceComplexity: 'Depends on implementation',
    commonMistake: 'Not handling edge cases like empty input or single elements.',
    generatedAt: new Date(),
    model: 'fallback',
  };
};

/**
 * Generate notes for multiple problems with rate limiting
 */
const generateBatchNotes = async (problems, onProgress = null) => {
  const results = [];
  for (let i = 0; i < problems.length; i++) {
    const notes = await generateNotes(problems[i]);
    results.push(notes);
    if (onProgress) onProgress(i + 1, problems.length);
    if (i < problems.length - 1) await sleep(300); // respect rate limits
  }
  return results;
};

module.exports = { generateNotes, generateBatchNotes, generateFallbackNotes };
