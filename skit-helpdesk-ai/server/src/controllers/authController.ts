import { Request, Response, NextFunction } from 'express';
import User from '../models/User.js';
import { generateTokens } from '../utils/jwt.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import logger from '../utils/logger.js';
import { IUserCreate, IUserLogin, ITokens } from '../types/index.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const ACCESS_COOKIE_OPTIONS = {
  ...COOKIE_OPTIONS,
  maxAge: 15 * 60 * 1000, // 15 minutes
};

class AuthController {
  /**
   * Register a new user
   */
  register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { email, password, name, studentId, department } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw AppError.conflict('User with this email already exists', 'EMAIL_EXISTS');
    }

    // Create new user
    const user = await User.create({
      email,
      password,
      name,
      studentId,
      department,
      role: 'student', // Default role
    });

    // Generate tokens
    const tokens = generateTokens({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Set cookies
    res.cookie('accessToken', tokens.accessToken, ACCESS_COOKIE_OPTIONS);
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          studentId: user.studentId,
          department: user.department,
        },
        tokens,
      },
    });
  });

  /**
   * Login user
   */
  login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    // Find user with password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw AppError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    // Check if user is active
    if (!user.isActive) {
      throw AppError.forbidden('Account is deactivated', 'ACCOUNT_INACTIVE');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw AppError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate tokens
    const tokens = generateTokens({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Set cookies
    res.cookie('accessToken', tokens.accessToken, ACCESS_COOKIE_OPTIONS);
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    logger.info(`User logged in: ${email}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          studentId: user.studentId,
          department: user.department,
          avatar: user.avatar,
        },
        tokens,
      },
    });
  });

  /**
   * Logout user
   */
  logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    // Clear cookies
    res.clearCookie('accessToken', { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    res.clearCookie('refreshToken', { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

    if (req.user) {
      logger.info(`User logged out: ${req.user.email}`);
    }

    res.json({
      success: true,
      message: 'Logout successful',
    });
  });

  /**
   * Refresh access token
   */
  refresh = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { user } = req;

    if (!user) {
      throw AppError.unauthorized('Invalid refresh token', 'INVALID_REFRESH');
    }

    // Verify user still exists
    const existingUser = await User.findById(user.userId);
    if (!existingUser || !existingUser.isActive) {
      throw AppError.unauthorized('User not found or inactive', 'USER_INVALID');
    }

    // Generate new tokens
    const tokens = generateTokens({
      userId: existingUser._id.toString(),
      email: existingUser.email,
      role: existingUser.role,
    });

    // Update cookies
    res.cookie('accessToken', tokens.accessToken, ACCESS_COOKIE_OPTIONS);
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: { tokens },
    });
  });

  /**
   * Get current user profile
   */
  me = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.user!;

    const user = await User.findById(userId);
    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          studentId: user.studentId,
          department: user.department,
          avatar: user.avatar,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt,
        },
      },
    });
  });

  /**
   * Change password
   */
  changePassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.user!;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw AppError.unauthorized('Current password is incorrect', 'INVALID_PASSWORD');
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Generate new tokens
    const tokens = generateTokens({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Update cookies
    res.cookie('accessToken', tokens.accessToken, ACCESS_COOKIE_OPTIONS);
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    logger.info(`Password changed for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Password changed successfully',
      data: { tokens },
    });
  });
}

export default new AuthController();
