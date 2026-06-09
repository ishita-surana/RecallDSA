const mongoose = require('mongoose');
const Problem = require('../models/Problem');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * GET /api/analytics
 * Returns topic distribution, difficulty stats, weak/strong topics
 */
const getAnalytics = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    // Total counts by difficulty
    const difficultyStats = await Problem.aggregate([
      { $match: { userId } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
    ]);

    // Platform distribution
    const platformStats = await Problem.aggregate([
      { $match: { userId } },
      { $group: { _id: '$platform', count: { $sum: 1 } } },
    ]);

    // Topic distribution (unwind tags)
    const topicStats = await Problem.aggregate([
      { $match: { userId } },
      { $unwind: { path: '$tags', preserveNullAndEmptyArrays: false } },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // AI notes status breakdown
    const aiStats = await Problem.aggregate([
      { $match: { userId } },
      { $group: { _id: '$aiStatus', count: { $sum: 1 } } },
    ]);

    // Most revised topics
    const revisedTopics = await Problem.aggregate([
      { $match: { userId, 'revisionMeta.isRevised': true } },
      { $unwind: { path: '$tags', preserveNullAndEmptyArrays: false } },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Recently revised
    const recentlyRevised = await Problem.find({
      userId,
      'revisionMeta.lastRevisedAt': { $ne: null },
    })
      .sort({ 'revisionMeta.lastRevisedAt': -1 })
      .limit(5)
      .lean();

    // Total counts
    const total = await Problem.countDocuments({ userId });
    const bookmarked = await Problem.countDocuments({ userId, 'revisionMeta.isBookmarked': true });
    const revised = await Problem.countDocuments({ userId, 'revisionMeta.isRevised': true });

    // Build difficulty map
    const difficulty = { Easy: 0, Medium: 0, Hard: 0 };
    difficultyStats.forEach((d) => {
      if (difficulty[d._id] !== undefined) difficulty[d._id] = d.count;
    });

    // Weak topics = topics with fewest problems solved
    const weakTopics = [...topicStats].sort((a, b) => a.count - b.count).slice(0, 5);
    const strongTopics = topicStats.slice(0, 5);

    return sendSuccess(res, 200, {
      summary: { total, bookmarked, revised, ...difficulty },
      topicDistribution: topicStats.slice(0, 20),
      platformDistribution: platformStats,
      aiStatus: aiStats,
      weakTopics,
      strongTopics,
      revisedTopics,
      recentlyRevised,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnalytics };
