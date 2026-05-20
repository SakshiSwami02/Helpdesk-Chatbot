import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import AnalyticsService from '../services/analyticsService.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Feedback from '../models/Feedback.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';

class AdminController {
  /**
   * Get dashboard statistics
   */
  getDashboardStats = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
    const stats = await AnalyticsService.getDashboardStats();

    res.json({
      success: true,
      data: { stats },
    });
  });

  /**
   * Get daily stats for charts
   */
  getDailyStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { days = 30 } = req.query;

    const stats = await AnalyticsService.getDailyStats(parseInt(days as string));

    res.json({
      success: true,
      data: { stats },
    });
  });

  /**
   * Get user activity
   */
  getUserActivity = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { limit = 20 } = req.query;

    const activity = await AnalyticsService.getUserActivity(parseInt(limit as string));

    res.json({
      success: true,
      data: { activity },
    });
  });

  /**
   * Get top queries
   */
  getTopQueries = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { limit = 10 } = req.query;

    const queries = await AnalyticsService.getTopQueries(parseInt(limit as string));

    res.json({
      success: true,
      data: { queries },
    });
  });

  /**
   * Get category distribution
   */
  getCategoryDistribution = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
    const distribution = await AnalyticsService.getCategoryDistribution();

    res.json({
      success: true,
      data: { distribution },
    });
  });

  /**
   * Get unresolved queries
   */
  getUnresolvedQueries = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Find conversations with no response in last 24h or low satisfaction
    const conversations = await Conversation.find({
      isActive: true,
      $or: [
        { updatedAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
        { 'metadata.satisfaction': { $lt: 3 } },
      ],
    })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .populate('userId', 'name email')
      .lean();

    // Get last message for each conversation
    const conversationsWithPreview = await Promise.all(
      conversations.map(async (conv: any) => {
        const lastMessage = await Message.findOne({
          conversationId: conv._id.toString(),
        })
          .sort({ timestamp: -1 })
          .lean();

        return {
          ...conv,
          lastMessage: lastMessage
            ? {
                content: lastMessage.content.substring(0, 100) + '...',
                timestamp: lastMessage.timestamp,
              }
            : null,
        };
      })
    );

    const total = await Conversation.countDocuments({
      isActive: true,
      $or: [
        { updatedAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
        { 'metadata.satisfaction': { $lt: 3 } },
      ],
    });

    res.json({
      success: true,
      data: { conversations: conversationsWithPreview },
      meta: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  });

  /**
   * Get feedback statistics
   */
  getFeedbackStats = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
    const stats = await AnalyticsService.getFeedbackStats();

    res.json({
      success: true,
      data: { stats },
    });
  });

  /**
   * Get recent feedback
   */
  getRecentFeedback = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { limit = 10 } = req.query;

    const feedback = await Feedback.find()
      .sort({ createdAt: -1 })
      .limit(parseInt(limit as string))
      .populate('userId', 'name email')
      .lean();

    res.json({
      success: true,
      data: { feedback },
    });
  });

  /**
   * Generate report
   */
  generateReport = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: 'Start date and end date are required',
      });
      return;
    }

    const report = await AnalyticsService.generateReport(
      new Date(startDate as string),
      new Date(endDate as string)
    );

    res.json({
      success: true,
      data: { report },
    });
  });

  /**
   * Get system health
   */
  getSystemHealth = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
    const [
      totalUsers,
      totalConversations,
      totalMessages,
      activeConversations,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments(),
      Conversation.countDocuments(),
      Message.countDocuments(),
      Conversation.countDocuments({ isActive: true }),
      User.countDocuments({
        lastLogin: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
    ]);

    res.json({
      success: true,
      data: {
        health: {
          status: 'healthy',
          timestamp: new Date().toISOString(),
          uptime: process.uptime(),
          memory: process.memoryUsage(),
        },
        stats: {
          totalUsers,
          totalConversations,
          totalMessages,
          activeConversations,
          recentUsers,
        },
      },
    });
  });

  /**
   * Export data
   */
  exportData = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { type, format = 'json' } = req.query;

    let data: any = {};

    switch (type) {
      case 'users':
        data.users = await User.find().select('-password').lean();
        break;
      case 'conversations':
        data.conversations = await Conversation.find().lean();
        break;
      case 'messages':
        data.messages = await Message.find().lean();
        break;
      case 'feedback':
        data.feedback = await Feedback.find().lean();
        break;
      case 'full':
        const [users, conversations, messages, feedback] = await Promise.all([
          User.find().select('-password').lean(),
          Conversation.find().lean(),
          Message.find().lean(),
          Feedback.find().lean(),
        ]);
        data = { users, conversations, messages, feedback };
        break;
      default:
        res.status(400).json({
          success: false,
          error: 'Invalid export type',
        });
        return;
    }

    const filename = `skit-export-${type}-${Date.now()}.${format}`;

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/json');

    res.json({
      success: true,
      data,
      meta: {
        exportType: type,
        format,
        timestamp: new Date().toISOString(),
        recordCount: Array.isArray(data) ? data.length : Object.keys(data).length,
      },
    });
  });
}

export default new AdminController();
