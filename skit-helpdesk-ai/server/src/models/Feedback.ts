import mongoose, { Schema, Document, Model } from 'mongoose';
import { IFeedback } from '../types/index.js';

interface IFeedbackDocument extends Omit<IFeedback, '_id'>, Document {}

interface IFeedbackModel extends Model<IFeedbackDocument> {
  getAverageRating(conversationId: string): Promise<number>;
  getFeedbackStats(): Promise<{
    total: number;
    averageRating: number;
    byCategory: Record<string, number>;
  }>;
  getRecentFeedback(limit?: number): Promise<IFeedbackDocument[]>;
}

const feedbackSchema = new Schema<IFeedbackDocument, IFeedbackModel>(
  {
    messageId: {
      type: String,
      required: [true, 'Message ID is required'],
      index: true,
    },
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      index: true,
    },
    conversationId: {
      type: String,
      required: [true, 'Conversation ID is required'],
      index: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['helpful', 'not_helpful', 'inaccurate', 'other'],
      default: 'helpful',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
feedbackSchema.index({ userId: 1, createdAt: -1 });
feedbackSchema.index({ conversationId: 1 });
feedbackSchema.index({ category: 1 });
feedbackSchema.index({ rating: 1 });

// Static method to get average rating for a conversation
feedbackSchema.statics.getAverageRating = async function (
  conversationId: string
): Promise<number> {
  const result = await this.aggregate([
    { $match: { conversationId } },
    { $group: { _id: null, avgRating: { $avg: '$rating' } } },
  ]);

  return result.length > 0 ? Math.round(result[0].avgRating * 10) / 10 : 0;
};

// Static method to get feedback statistics
feedbackSchema.statics.getFeedbackStats = async function () {
  const total = await this.countDocuments();
  const avgResult = await this.aggregate([
    { $group: { _id: null, avgRating: { $avg: '$rating' } } },
  ]);
  const averageRating =
    avgResult.length > 0 ? Math.round(avgResult[0].avgRating * 10) / 10 : 0;

  const byCategory = await this.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const categoryMap: Record<string, number> = {};
  byCategory.forEach((item) => {
    categoryMap[item._id] = item.count;
  });

  return {
    total,
    averageRating,
    byCategory: categoryMap,
  };
};

// Static method to get recent feedback
feedbackSchema.statics.getRecentFeedback = function (limit: number = 10) {
  return this.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name email')
    .lean();
};

const Feedback = mongoose.model<IFeedbackDocument, IFeedbackModel>(
  'Feedback',
  feedbackSchema
);

export default Feedback;
