import express from 'express';
import {
  getWeeklyOverview,
  getDailyTaskData,
  getCompletionRateByDay,
  getBestDay,
  getTasksByDate
} from '../controllers/analyticsController';
import  authenticate  from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/analytics/weekly-overview
 * @desc    Get weekly productivity overview statistics
 * @access  Private
 */
router.get('/weekly-overview', getWeeklyOverview);

/**
 * @route   GET /api/analytics/daily-tasks
 * @desc    Get daily task completion data
 * @access  Private
 * @query   days - Number of days to analyze (default: 7)
 */
router.get('/daily-tasks', getDailyTaskData);

/**
 * @route   GET /api/analytics/completion-by-day
 * @desc    Get completion rate by day of week
 * @access  Private
 * @query   days - Number of days to analyze (default: 30)
 */
router.get('/completion-by-day', getCompletionRateByDay);

/**
 * @route   GET /api/analytics/best-day
 * @desc    Get best performing day of the week
 * @access  Private
 */
router.get('/best-day', getBestDay);

/**
 * @route   GET /api/analytics/tasks-by-date
 * @desc    Get tasks grouped by date for calendar view
 * @access  Private
 * @query   month - Month number (0-11)
 * @query   year - Year (e.g., 2024)
 */
router.get('/tasks-by-date', getTasksByDate);

export default router;
