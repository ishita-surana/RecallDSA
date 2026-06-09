/**
 * AI prompt templates for DSA revision note generation
 */

const generateRevisionPrompt = (problem) => {
  return `You are an expert DSA interview coach. Generate concise revision notes for this problem.

Problem: ${problem.title}
Difficulty: ${problem.difficulty}
Topics: ${problem.tags.join(', ') || 'General'}
Platform: ${problem.platform === 'leetcode' ? 'LeetCode' : 'GeeksForGeeks'}

Respond ONLY with a valid JSON object in this exact format (no markdown, no extra text):
{
  "pattern": "The algorithmic pattern used (e.g., Sliding Window, Two Pointers, BFS)",
  "approach": "1-2 sentences describing the core approach/algorithm",
  "keyInsight": "The key trick or insight that makes the solution efficient",
  "timeComplexity": "O(...) with brief explanation",
  "spaceComplexity": "O(...) with brief explanation",
  "commonMistake": "The most common mistake or pitfall to avoid"
}

Rules:
- Keep each field to 1-2 sentences max
- Focus on interview-relevant insight, not theory
- Be specific and actionable
- Do NOT include code snippets`;
};

const generateBatchPrompt = (problems) => {
  return `You are an expert DSA interview coach. Generate concise revision notes for ${problems.length} problems.

${problems.map((p, i) => `${i + 1}. ${p.title} (${p.difficulty}) - Topics: ${p.tags.join(', ') || 'General'}`).join('\n')}

Respond ONLY with a valid JSON array where each object has:
{ "pattern", "approach", "keyInsight", "timeComplexity", "spaceComplexity", "commonMistake" }

Keep each field to 1-2 sentences. Focus on interview insight.`;
};

module.exports = { generateRevisionPrompt, generateBatchPrompt };
