const Problem = require('../models/Problem');
const RevisionSession = require('../models/RevisionSession');
const { sendSuccess, sendError } = require('../utils/apiResponse');

/**
 * GET /api/revision/schedule
 * Get upcoming revision schedule
 */
const getSchedule = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const sessions = await RevisionSession.find({
      userId,
      isCompleted: false,
      scheduledDate: { $gte: now, $lte: in7Days },
    })
      .populate('problemId', 'title difficulty tags platform url aiNotes')
      .sort({ scheduledDate: 1 })
      .lean();

    // Due today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    const dueToday = sessions.filter(
      (s) => s.scheduledDate >= today && s.scheduledDate < tomorrow
    );

    return sendSuccess(res, 200, { sessions, dueToday, total: sessions.length });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/revision/:id/schedule
 * Schedule a problem for future revision (spaced repetition)
 */
const scheduleRevision = async (req, res, next) => {
  try {
    const { intervalDays = 1 } = req.body;
    const userId = req.user._id;
    const problemId = req.params.id;

    const validIntervals = [1, 7, 30];
    if (!validIntervals.includes(parseInt(intervalDays))) {
      return sendError(res, 400, 'Interval must be 1, 7, or 30 days');
    }

    const problem = await Problem.findOne({ _id: problemId, userId });
    if (!problem) return sendError(res, 404, 'Problem not found');

    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + parseInt(intervalDays));
    scheduledDate.setHours(9, 0, 0, 0); // 9 AM

    // Update problem's next revision date
    problem.revisionMeta.nextRevisionDate = scheduledDate;
    problem.revisionMeta.revisionInterval = parseInt(intervalDays);
    await problem.save();

    // Create revision session
    const session = await RevisionSession.create({
      userId,
      problemId,
      scheduledDate,
      intervalDays: parseInt(intervalDays),
    });

    return sendSuccess(
      res,
      201,
      { session, scheduledDate },
      `Revision scheduled for ${scheduledDate.toDateString()}`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/revision/:sessionId/complete
 */
const completeSession = async (req, res, next) => {
  try {
    const { confidence } = req.body;

    const session = await RevisionSession.findOne({
      _id: req.params.sessionId,
      userId: req.user._id,
    });

    if (!session) return sendError(res, 404, 'Session not found');

    session.isCompleted = true;
    session.completedAt = new Date();
    if (confidence) session.confidence = confidence;
    await session.save();

    return sendSuccess(res, 200, { session }, 'Revision session completed');
  } catch (error) {
    next(error);
  }
};

module.exports = { getSchedule, scheduleRevision, completeSession };
