import { Router } from 'express';
import { authController } from '../controllers/index.js';
import {
  authenticate,
  verifyRefresh,
  authLimiter,
} from '../middleware/index.js';
import {
  createValidator,
  validateRegister,
  validateLogin,
  validatePasswordChange,
} from '../middleware/index.js';

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  '/register',
  authLimiter,
  createValidator(validateRegister),
  authController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
  '/login',
  authLimiter,
  createValidator(validateLogin),
  authController.login
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public (requires refresh token)
 */
router.post('/refresh', verifyRefresh, authController.refresh);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authenticate, authController.me);

/**
 * @route   PATCH /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.patch(
  '/change-password',
  authenticate,
  createValidator(validatePasswordChange),
  authController.changePassword
);

export default router;
