const Problem = require('../models/Problem');
const User = require('../models/User');
const leetcodeService = require('../services/leetcodeService');
const gfgService = require('../services/gfgService');
const aiService = require('../services/aiService');
const { sendSuccess, sendError, sendPaginated } = require('../utils/apiResponse');
const { chunkArray } = require('../utils/helpers');

/**
 * POST /api/problems/fetch
 * Fetch problems from LeetCode and/or GFG and save to DB
 */
const fetchProblems = async (req, res, next) => {
  try {
    const { platform } = req.body; // 'leetcode', 'geeksforgeeks', or 'all'
    const user = req.user;

    const lcUsername = user.profiles.leetcode;
    const gfgUsername = user.profiles.geeksforgeeks;

    if (!lcUsername && !gfgUsername) {
      return sendError(res, 400, 'Please add at least one coding profile in settings first');
    }

    let allProblems = [];
    const errors = [];

    // Fetch from LeetCode
    if ((platform === 'leetcode' || platform === 'all' || !platform) && lcUsername) {
      try {
        const sessionCookie = user.profiles.leetcodeSession || '';
        const lcProblems = await leetcodeService.fetchSolvedProblems(lcUsername, sessionCookie);
        allProblems.push(...lcProblems);
        await User.findByIdAndUpdate(user._id, { 'lastFetched.leetcode': new Date() });
      } catch (err) {
        errors.push(`LeetCode: ${err.message}`);
      }
    }

    // Fetch from GFG
    if ((platform === 'geeksforgeeks' || platform === 'all' || !platform) && gfgUsername) {
      try {
        const gfgProblems = await gfgService.fetchSolvedProblems(gfgUsername);
        allProblems.push(...gfgProblems);
        await User.findByIdAndUpdate(user._id, { 'lastFetched.geeksforgeeks': new Date() });
      } catch (err) {
        errors.push(`GFG: ${err.message}`);
      }
    }

    if (allProblems.length === 0 && errors.length > 0) {
      return sendError(res, 422, errors.join('; '));
    }

    // Upsert problems into DB (prevent duplicates)
    let saved = 0;
    let skipped = 0;

    for (const p of allProblems) {
      try {
        const existing = await Problem.findOne({
          userId: user._id,
          platform: p.platform,
          titleSlug: p.titleSlug,
        });

        if (!existing) {
          await Problem.create({
            ...p,
            userId: user._id,
            aiStatus: 'pending',
          });
          saved++;
        } else {
          skipped++;
        }
      } catch (e) {
        if (e.code !== 11000) throw e; // ignore duplicate key errors
        skipped++;
      }
    }

    // Trigger AI generation for new problems (async, don't wait)
    if (user.settings.aiAutoGenerate && saved > 0) {
      generateAINotesAsync(user._id).catch(console.error);
    }

    return sendSuccess(
      res,
      200,
      { saved, skipped, total: allProblems.length, errors },
      `Fetched ${allProblems.length} problems. ${saved} new, ${skipped} already saved.`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Background AI generation for pending problems
 */
const generateAINotesAsync = async (userId) => {
  const pending = await Problem.find({
    userId,
    aiStatus: 'pending',
  }).limit(50);

  for (const problem of pending) {
    try {
      await Problem.findByIdAndUpdate(problem._id, { aiStatus: 'generating' });
      const notes = await aiService.generateNotes(problem);
      await Problem.findByIdAndUpdate(problem._id, {
        aiNotes: notes,
        aiStatus: 'done',
      });
    } catch {
      await Problem.findByIdAndUpdate(problem._id, { aiStatus: 'failed' });
    }
  }
};

/**
 * GET /api/problems
 * Get user's problems with filtering, search, pagination
 */
const getProblems = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 50,
      difficulty,
      platform,
      tag,
      search,
      bookmarked,
      revised,
      aiStatus,
      sort = '-fetchedAt',
    } = req.query;

    const query = { userId: req.user._id };

    if (difficulty) query.difficulty = difficulty;
    if (platform) query.platform = platform;
    if (tag) query.tags = { $in: [tag] };
    if (bookmarked === 'true') query['revisionMeta.isBookmarked'] = true;
    if (revised === 'true') query['revisionMeta.isRevised'] = true;
    if (aiStatus) query.aiStatus = aiStatus;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Problem.countDocuments(query);
    const problems = await Problem.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    return sendPaginated(res, problems, total, page, limit);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/problems/:id
 */
const getProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!problem) return sendError(res, 404, 'Problem not found');
    return sendSuccess(res, 200, { problem });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/problems/:id/generate
 * Regenerate AI notes for a specific problem
 */
const generateNotes = async (req, res, next) => {
  try {
    const problem = await Problem.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!problem) return sendError(res, 404, 'Problem not found');

    await Problem.findByIdAndUpdate(problem._id, { aiStatus: 'generating' });

    try {
      const notes = await aiService.generateNotes(problem);
      const updated = await Problem.findByIdAndUpdate(
        problem._id,
        { aiNotes: notes, aiStatus: 'done' },
        { new: true }
      );
      return sendSuccess(res, 200, { problem: updated }, 'AI notes generated successfully');
    } catch (err) {
      await Problem.findByIdAndUpdate(problem._id, { aiStatus: 'failed' });
      return sendError(res, 500, 'AI generation failed: ' + err.message);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/problems/:id/bookmark
 */
const toggleBookmark = async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, userId: req.user._id });
    if (!problem) return sendError(res, 404, 'Problem not found');

    problem.revisionMeta.isBookmarked = !problem.revisionMeta.isBookmarked;
    await problem.save();

    return sendSuccess(res, 200, { isBookmarked: problem.revisionMeta.isBookmarked });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/problems/:id/revised
 */
const markRevised = async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, userId: req.user._id });
    if (!problem) return sendError(res, 404, 'Problem not found');

    problem.revisionMeta.isRevised = true;
    problem.revisionMeta.revisedCount += 1;
    problem.revisionMeta.lastRevisedAt = new Date();

    await problem.save();
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'stats.totalRevised': 1 },
      'stats.lastActive': new Date(),
    });

    return sendSuccess(res, 200, { revisionMeta: problem.revisionMeta });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  fetchProblems,
  getProblems,
  getProblem,
  generateNotes,
  toggleBookmark,
  markRevised,
};
