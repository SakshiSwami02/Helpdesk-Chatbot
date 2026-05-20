import { Router } from 'express';
import { adminController } from '../controllers/index.js';
import {
  authenticate,
  requireAdmin,
} from '../middleware/index.js';

const router = Router();

/**
 * @route   GET /api/admin/dashboard
 * @desc    Get dashboard statistics
 * @access  Private (Admin)
 */
router.get('/dashboard', authenticate, requireAdmin, adminController.getDashboardStats);

/**
 * @route   GET /api/admin/stats/daily
 * @desc    Get daily statistics for charts
 * @access  Private (Admin)
 */
router.get('/stats/daily', authenticate, requireAdmin, adminController.getDailyStats);

/**
 * @route   GET /api/admin/activity
 * @desc    Get user activity
 * @access  Private (Admin)
 */
router.get('/activity', authenticate, requireAdmin, adminController.getUserActivity);

/**
 * @route   GET /api/admin/queries/top
 * @desc    Get top queries
 * @access  Private (Admin)
 */
router.get('/queries/top', authenticate, requireAdmin, adminController.getTopQueries);

/**
 * @route   GET /api/admin/categories/distribution
 * @desc    Get category distribution
 * @access  Private (Admin)
 */
router.get(
  '/categories/distribution',
  authenticate,
  requireAdmin,
  adminController.getCategoryDistribution
);

/**
 * @route   GET /api/admin/unresolved
 * @desc    Get unresolved queries
 * @access  Private (Admin)
 */
router.get('/unresolved', authenticate, requireAdmin, adminController.getUnresolvedQueries);

/**
 * @route   GET /api/admin/feedback/stats
 * @desc    Get feedback statistics
 * @access  Private (Admin)
 */
router.get('/feedback/stats', authenticate, requireAdmin, adminController.getFeedbackStats);

/**
 * @route   GET /api/admin/feedback/recent
 * @desc    Get recent feedback
 * @access  Private (Admin)
 */
router.get('/feedback/recent', authenticate, requireAdmin, adminController.getRecentFeedback);

/**
 * @route   GET /api/admin/report
 * @desc    Generate report
 * @access  Private (Admin)
 */
router.get('/report', authenticate, requireAdmin, adminController.generateReport);

/**
 * @route   GET /api/admin/health
 * @desc    Get system health
 * @access  Private (Admin)
 */
router.get('/health', authenticate, requireAdmin, adminController.getSystemHealth);

/**
 * @route   GET /api/admin/export
 * @desc    Export data
 * @access  Private (Admin)
 */
router.get('/export', authenticate, requireAdmin, adminController.exportData);

export default router;
