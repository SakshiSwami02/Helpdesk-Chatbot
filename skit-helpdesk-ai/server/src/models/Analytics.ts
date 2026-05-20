import mongoose, { Schema, Document, Model } from 'mongoose';
import { IAnalytics, IDailyStats } from '../types/index.js';

interface IAnalyticsDocument extends Omit<IAnalytics, '_id'>, Document {}

interface IAnalyticsModel extends Model<IAnalyticsDocument> {
  recordDailyStats(stats: Partial<IAnalytics>): Promise<IAnalyticsDocument>;
  getStatsByDateRange(startDate: Date, endDate: Date): Promise<IAnalyticsDocument[]>;
  getDashboardStats(): Promise<IDailyStats[]>;
  incrementTodayConversations(): Promise<void>;
  incrementTodayMessages(): Promise<void>;
  addUniqueUser(userId: string): Promise<void>;
  recordQuery(query: string): Promise<void>;
}

const analyticsSchema = new Schema<IAnalyticsDocument, IAnalyticsModel>(
  {
    date: {
      type: Date,
      required: true,
      unique: true,
      index: true,
    },
    totalConversations: {
      type: Number,
      default: 0,
    },
    totalMessages: {
      type: Number,
      default: 0,
    },
    uniqueUsers: {
      type: Number,
      default: 0,
    },
    avgResponseTime: {
      type: Number,
      default: 0,
    },
    satisfactionRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    topQueries: [
      {
        query: String,
        count: Number,
      },
    ],
    categoryDistribution: {
      type: Map,
      of: Number,
      default: new Map(),
    },
    hourlyDistribution: {
      type: [Number],
      default: Array(24).fill(0),
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
analyticsSchema.index({ date: -1 });

// Static method to record daily stats
analyticsSchema.statics.recordDailyStats = async function (
  stats: Partial<IAnalytics>
) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return this.findOneAndUpdate(
    { date: today },
    { $set: stats },
    { upsert: true, new: true }
  );
};

// Static method to get stats by date range
analyticsSchema.statics.getStatsByDateRange = function (
  startDate: Date,
  endDate: Date
) {
  return this.find({
    date: { $gte: startDate, $lte: endDate },
  })
    .sort({ date: 1 })
    .lean();
};

// Static method to get dashboard stats
analyticsSchema.statics.getDashboardStats = async function (): Promise<
  IDailyStats[]
> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const stats = await this.find({
    date: { $gte: thirtyDaysAgo },
  })
    .sort({ date: 1 })
    .lean();

  return stats.map((stat) => ({
    date: stat.date.toISOString().split('T')[0],
    conversations: stat.totalConversations,
    messages: stat.totalMessages,
    users: stat.uniqueUsers,
    avgResponseTime: stat.avgResponseTime,
  }));
};

// Static method to increment today's conversation count
analyticsSchema.statics.incrementTodayConversations = async function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await this.findOneAndUpdate(
    { date: today },
    { $inc: { totalConversations: 1 } },
    { upsert: true }
  );
};

// Static method to increment today's message count
analyticsSchema.statics.incrementTodayMessages = async function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await this.findOneAndUpdate(
    { date: today },
    { $inc: { totalMessages: 1 } },
    { upsert: true }
  );
};

// Static method to add unique user (simplified - actual unique tracking would need a set)
analyticsSchema.statics.addUniqueUser = async function (userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // In production, you'd maintain a set of unique user IDs for the day
  // For now, we'll just increment the counter
  await this.findOneAndUpdate(
    { date: today },
    { $inc: { uniqueUsers: 1 } },
    { upsert: true }
  );
};

// Static method to record a query
analyticsSchema.statics.recordQuery = async function (query: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const normalizedQuery = query.toLowerCase().trim().substring(0, 100);

  await this.findOneAndUpdate(
    { date: today },
    {
      $inc: { 'topQueries.$[elem].count': 1 },
    },
    {
      upsert: true,
      arrayFilters: [{ 'elem.query': normalizedQuery }],
    }
  );
};

// Instance method to update hourly distribution
analyticsSchema.methods.recordHourlyActivity = function (hour: number) {
  if (hour >= 0 && hour < 24) {
    this.hourlyDistribution[hour] += 1;
  }
  return this.save();
};

// Instance method to update category distribution
analyticsSchema.methods.incrementCategory = function (category: string) {
  const current = this.categoryDistribution.get(category) || 0;
  this.categoryDistribution.set(category, current + 1);
  return this.save();
};

const Analytics = mongoose.model<IAnalyticsDocument, IAnalyticsModel>(
  'Analytics',
  analyticsSchema
);

export default Analytics;
