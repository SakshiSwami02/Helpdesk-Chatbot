import { Router } from 'express';
import { userController } from '../controllers/index.js';
import {
  authenticate,
  requireAdmin,
  requireSuperAdmin,
} from '../middleware/index.js';
import {
  createValidator,
  validateFeedback,
} from '../middleware/index.js';

const router = Router();

/**
 * @route   GET /api/users
 * @desc    Get all users (admin only)
 * @access  Private (Admin)
 */
router.get('/', authenticate, requireAdmin, userController.getAllUsers);

/**
 * @route   GET /api/users/stats
 * @desc    Get user statistics
 * @access  Private
 */
router.get('/stats', authenticate, userController.getUserStats);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID (admin only)
 * @access  Private (Admin)
 */
router.get('/:id', authenticate, requireAdmin, userController.getUserById);

/**
 * @route   PATCH /api/users/profile
 * @desc    Update current user profile
 * @access  Private
 */
router.patch('/profile', authenticate, userController.updateProfile);

/**
 * @route   PATCH /api/users/:id/role
 * @desc    Update user role (superadmin only)
 * @access  Private (Superadmin)
 */
router.patch('/:id/role', authenticate, requireSuperAdmin, userController.updateUserRole);

/**
 * @route   PATCH /api/users/:id/status
 * @desc    Toggle user active status (admin only)
 * @access  Private (Admin)
 */
router.patch('/:id/status', authenticate, requireAdmin, userController.toggleUserStatus);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user (admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', authenticate, requireAdmin, userController.deleteUser);

/**
 * @route   POST /api/users/feedback
 * @desc    Submit feedback
 * @access  Private
 */
router.post(
  '/feedback',
  authenticate,
  createValidator(validateFeedback),
  userController.submitFeedback
);

export default router;
