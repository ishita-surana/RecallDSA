const express = require('express');
const { body } = require('express-validator');
const {
  fetchProblems,
  getProblems,
  getProblem,
  generateNotes,
  toggleBookmark,
  markRevised,
} = require('../controllers/problemController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// All routes require authentication
router.use(protect);

router.post(
  '/fetch',
  [body('platform').optional().isIn(['leetcode', 'geeksforgeeks', 'all'])],
  validate,
  fetchProblems
);

router.get('/', getProblems);
router.get('/:id', getProblem);
router.post('/:id/generate', generateNotes);
router.patch('/:id/bookmark', toggleBookmark);
router.patch('/:id/revised', markRevised);

module.exports = router;
