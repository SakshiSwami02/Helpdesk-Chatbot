import Analytics from '../models/Analytics.js';
import Conversation from '../models/Conversation.js';
import User from '../models/User.js';
import Message from '../models/Message.js';
import Feedback from '../models/Feedback.js';
import logger from '../utils/logger.js';
import {
  IDashboardStats,
  IUserActivity,
  IDailyStats,
} from '../types/index.js';

class AnalyticsService {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<IDashboardStats> {
    try {
      // Get total counts
      const totalUsers = await User.countDocuments();
      const activeUsers = await User.countDocuments({ isActive: true });
      const totalConversations = await Conversation.countDocuments();
      const totalMessages = await Message.countDocuments();

      // Get unresolved queries (conversations with low satisfaction or no recent activity)
      const unresolvedQueries = await Conversation.countDocuments({
        isActive: true,
        updatedAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        'metadata.satisfaction': { $lt: 3 },
      });

      // Calculate average response time from recent messages
      const recentMessages = await Message.find({
        'metadata.responseTime': { $exists: true },
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      });

      const avgResponseTime =
        recentMessages.length > 0
          ? recentMessages.reduce((sum, msg) => sum + (msg.metadata?.responseTime || 0), 0) /
            recentMessages.length
          : 0;

      // Calculate satisfaction rate from feedback
      const feedbackStats = await Feedback.getFeedbackStats();
      const satisfactionRate =
        feedbackStats.total > 0
          ? (feedbackStats.averageRating / 5) * 100
          : 0;

      // Calculate daily growth (comparing today vs yesterday)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const todayUsers = await User.countDocuments({
        createdAt: { $gte: today },
      });
      const yesterdayUsers = await User.countDocuments({
        createdAt: { $gte: yesterday, $lt: today },
      });

      const todayConversations = await Conversation.countDocuments({
        createdAt: { $gte: today },
      });
      const yesterdayConversations = await Conversation.countDocuments({
        createdAt: { $gte: yesterday, $lt: today },
      });

      return {
        totalUsers,
        activeUsers,
        totalConversations,
        totalMessages,
        avgResponseTime: Math.round(avgResponseTime),
        satisfactionRate: Math.round(satisfactionRate),
        unresolvedQueries,
        dailyGrowth: {
          users: todayUsers - yesterdayUsers,
          conversations: todayConversations - yesterdayConversations,
        },
      };
    } catch (error) {
      logger.error('Error getting dashboard stats:', error);
      throw error;
    }
  }

  /**
   * Get daily stats for charts
   */
  async getDailyStats(days: number = 30): Promise<IDailyStats[]> {
    try {
      return await Analytics.getDashboardStats();
    } catch (error) {
      logger.error('Error getting daily stats:', error);
      return [];
    }
  }

  /**
   * Get user activity data
   */
  async getUserActivity(limit: number = 20): Promise<IUserActivity[]> {
    try {
      const users = await User.find({ isActive: true })
        .select('_id name email lastLogin')
        .sort({ lastLogin: -1 })
        .limit(limit)
        .lean();

      const activityData: IUserActivity[] = [];

      for (const user of users) {
        const conversationCount = await Conversation.countDocuments({
          userId: user._id.toString(),
        });

        // Determine status based on last login
        let status: 'online' | 'offline' | 'away' = 'offline';
        if (user.lastLogin) {
          const minutesSinceLogin =
            (Date.now() - new Date(user.lastLogin).getTime()) / (1000 * 60);
          if (minutesSinceLogin < 5) {
            status = 'online';
          } else if (minutesSinceLogin < 30) {
            status = 'away';
          }
        }

        activityData.push({
          userId: user._id.toString(),
          name: user.name,
          email: user.email,
          lastActive: user.lastLogin || new Date(0),
          conversationCount,
          status,
        });
      }

      return activityData;
    } catch (error) {
      logger.error('Error getting user activity:', error);
      return [];
    }
  }

  /**
   * Get top queries
   */
  async getTopQueries(limit: number = 10): Promise<{ query: string; count: number }[]> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const analytics = await Analytics.find({
        date: { $gte: thirtyDaysAgo },
      }).lean();

      const queryCounts: Record<string, number> = {};

      for (const record of analytics) {
        for (const q of record.topQueries || []) {
          queryCounts[q.query] = (queryCounts[q.query] || 0) + q.count;
        }
      }

      return Object.entries(queryCounts)
        .map(([query, count]) => ({ query, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
    } catch (error) {
      logger.error('Error getting top queries:', error);
      return [];
    }
  }

  /**
   * Get category distribution
   */
  async getCategoryDistribution(): Promise<Record<string, number>> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const analytics = await Analytics.find({
        date: { $gte: thirtyDaysAgo },
      }).lean();

      const distribution: Record<string, number> = {};

      for (const record of analytics) {
        const categories = record.categoryDistribution || new Map();
        for (const [category, count] of categories.entries()) {
          distribution[category] = (distribution[category] || 0) + count;
        }
      }

      return distribution;
    } catch (error) {
      logger.error('Error getting category distribution:', error);
      return {};
    }
  }

  /**
   * Record chat interaction for analytics
   */
  async recordChatInteraction(
    userId: string,
    category?: string
  ): Promise<void> {
    try {
      await Analytics.incrementTodayMessages();
      await Analytics.addUniqueUser(userId);

      if (category) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const analytics = await Analytics.findOne({ date: today });
        if (analytics) {
          await analytics.incrementCategory(category);
        }
      }
    } catch (error) {
      logger.error('Error recording chat interaction:', error);
    }
  }

  /**
   * Get feedback statistics
   */
  async getFeedbackStats() {
    try {
      return await Feedback.getFeedbackStats();
    } catch (error) {
      logger.error('Error getting feedback stats:', error);
      return { total: 0, averageRating: 0, byCategory: {} };
    }
  }

  /**
   * Generate report data
   */
  async generateReport(
    startDate: Date,
    endDate: Date
  ): Promise<{
    totalConversations: number;
    totalMessages: number;
    uniqueUsers: number;
    avgResponseTime: number;
    satisfactionRate: number;
    topQueries: { query: string; count: number }[];
    categoryDistribution: Record<string, number>;
  }> {
    try {
      const stats = await Analytics.getStatsByDateRange(startDate, endDate);

      let totalConversations = 0;
      let totalMessages = 0;
      let totalResponseTime = 0;
      let responseCount = 0;
      const uniqueUsers = new Set<string>();
      const queryCounts: Record<string, number> = {};
      const categoryDistribution: Record<string, number> = {};

      for (const record of stats) {
        totalConversations += record.totalConversations;
        totalMessages += record.totalMessages;

        // Aggregate response times
        if (record.avgResponseTime > 0) {
          totalResponseTime += record.avgResponseTime;
          responseCount++;
        }

        // Aggregate queries
        for (const q of record.topQueries || []) {
          queryCounts[q.query] = (queryCounts[q.query] || 0) + q.count;
        }

        // Aggregate categories
        const categories = record.categoryDistribution || new Map();
        for (const [cat, count] of categories.entries()) {
          categoryDistribution[cat] = (categoryDistribution[cat] || 0) + count;
        }
      }

      // Get feedback stats for satisfaction rate
      const feedbackStats = await Feedback.getFeedbackStats();

      const topQueries = Object.entries(queryCounts)
        .map(([query, count]) => ({ query, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      return {
        totalConversations,
        totalMessages,
        uniqueUsers: uniqueUsers.size,
        avgResponseTime:
          responseCount > 0 ? Math.round(totalResponseTime / responseCount) : 0,
        satisfactionRate: Math.round(feedbackStats.averageRating * 20), // Convert 5-star to percentage
        topQueries,
        categoryDistribution,
      };
    } catch (error) {
      logger.error('Error generating report:', error);
      throw error;
    }
  }
}

export default new AnalyticsService();
