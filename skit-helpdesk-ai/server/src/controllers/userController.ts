import { Request, Response } from 'express';
import User from '../models/User.js';
import Feedback from '../models/Feedback.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

class UserController {
  /**
   * Get all users (admin only)
   */
  getAllUsers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const {
      page = 1,
      limit = 20,
      role,
      search,
      sort = 'createdAt',
      order = 'desc',
    } = req.query;

    const query: any = {};

    if (role) {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ [sort as string]: sortOrder })
        .skip(skip)
        .limit(parseInt(limit as string))
        .select('-password')
        .lean(),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: { users },
      meta: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  });

  /**
   * Get user by ID (admin only)
   */
  getUserById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const user = await User.findById(id).select('-password');

    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    res.json({
      success: true,
      data: { user },
    });
  });

  /**
   * Update user profile
   */
  updateProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.user!;
    const { name, studentId, department, avatar } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    // Update allowed fields
    if (name) user.name = name;
    if (studentId) user.studentId = studentId;
    if (department) user.department = department;
    if (avatar) user.avatar = avatar;

    await user.save();

    logger.info(`User profile updated: ${userId}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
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
      },
    });
  });

  /**
   * Update user role (superadmin only)
   */
  updateUserRole = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { role } = req.body;

    if (!['student', 'admin', 'superadmin'].includes(role)) {
      throw AppError.badRequest('Invalid role', 'INVALID_ROLE');
    }

    const user = await User.findById(id);

    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    user.role = role;
    await user.save();

    logger.info(`User role updated: ${id} -> ${role}`);

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: { user: { id: user._id, role: user.role } },
    });
  });

  /**
   * Toggle user active status (admin only)
   */
  toggleUserStatus = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { isActive } = req.body;

    const user = await User.findById(id);

    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    // Prevent deactivating own account
    if (user._id.toString() === req.user!.userId) {
      throw AppError.badRequest('Cannot deactivate your own account', 'SELF_DEACTIVATION');
    }

    user.isActive = isActive;
    await user.save();

    logger.info(`User status updated: ${id} -> ${isActive ? 'active' : 'inactive'}`);

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user: { id: user._id, isActive: user.isActive } },
    });
  });

  /**
   * Delete user (admin only)
   */
  deleteUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    // Prevent deleting own account
    if (id === req.user!.userId) {
      throw AppError.badRequest('Cannot delete your own account', 'SELF_DELETION');
    }

    const user = await User.findById(id);

    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    await User.findByIdAndDelete(id);

    logger.info(`User deleted: ${id}`);

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  });

  /**
   * Get user statistics
   */
  getUserStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.user!;

    const [totalUsers, adminCount, activeUsers, newUsers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: { $in: ['admin', 'superadmin'] } }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          adminCount,
          activeUsers,
          newUsers,
        },
      },
    });
  });

  /**
   * Submit feedback
   */
  submitFeedback = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.user!;
    const { messageId, conversationId, rating, comment, category } = req.body;

    const feedback = await Feedback.create({
      messageId,
      userId,
      conversationId,
      rating,
      comment,
      category: category || 'helpful',
    });

    logger.info(`Feedback submitted by ${userId}`);

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: { feedback },
    });
  });
}

export default new UserController();
