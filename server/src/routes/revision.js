const express = require('express');
const { body } = require('express-validator');
const { getSchedule, scheduleRevision, completeSession } = require('../controllers/revisionController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/schedule', getSchedule);

router.post(
  '/:id/schedule',
  [body('intervalDays').optional().isIn([1, 7, 30]).withMessage('Interval must be 1, 7, or 30')],
  validate,
  scheduleRevision
);

router.patch('/:sessionId/complete', completeSession);

module.exports = router;
