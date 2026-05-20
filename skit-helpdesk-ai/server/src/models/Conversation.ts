import mongoose, { Schema, Document, Model } from 'mongoose';
import { IConversation } from '../types/index.js';

interface IConversationDocument extends Omit<IConversation, '_id' | 'messages'>, Document {}

interface IConversationModel extends Model<IConversationDocument> {
  findByUser(userId: string, options: { page?: number; limit?: number; isActive?: boolean }): Promise<IConversationDocument[]>;
  getActiveConversationsCount(userId: string): Promise<number>;
  updateTimestamp(conversationId: string): Promise<void>;
}

const conversationSchema = new Schema<IConversationDocument, IConversationModel>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
      default: 'New Conversation',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metadata: {
      category: {
        type: String,
        default: null,
      },
      tags: [{
        type: String,
      }],
      satisfaction: {
        type: Number,
        min: 1,
        max: 5,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
conversationSchema.index({ userId: 1, isActive: 1 });
conversationSchema.index({ userId: 1, updatedAt: -1 });
conversationSchema.index({ isActive: 1 });
conversationSchema.index({ createdAt: -1 });
conversationSchema.index({ 'metadata.category': 1 });

// Static method to find conversations by user
conversationSchema.statics.findByUser = function (
  userId: string,
  options: { page?: number; limit?: number; isActive?: boolean } = {}
) {
  const { page = 1, limit = 20, isActive } = options;
  const skip = (page - 1) * limit;

  const query: any = { userId };
  if (typeof isActive === 'boolean') {
    query.isActive = isActive;
  }

  return this.find(query)
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
};

// Static method to get active conversations count
conversationSchema.statics.getActiveConversationsCount = function (userId: string) {
  return this.countDocuments({ userId, isActive: true });
};

// Static method to update timestamp
conversationSchema.statics.updateTimestamp = async function (conversationId: string) {
  await this.findByIdAndUpdate(conversationId, { updatedAt: new Date() });
};

// Instance method to archive conversation
conversationSchema.methods.archive = async function () {
  this.isActive = false;
  return this.save();
};

// Instance method to update title
conversationSchema.methods.updateTitle = async function (title: string) {
  this.title = title;
  return this.save();
};

const Conversation = mongoose.model<IConversationDocument, IConversationModel>(
  'Conversation',
  conversationSchema
);

export default Conversation;
