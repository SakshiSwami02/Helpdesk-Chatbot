import mongoose, { Schema, Document, Model } from 'mongoose';
import { IMessage } from '../types/index.js';

interface IMessageDocument extends Omit<IMessage, '_id'>, Document {}

interface IMessageModel extends Model<IMessageDocument> {}

const messageSchema = new Schema<IMessageDocument, IMessageModel>(
  {
    conversationId: {
      type: String,
      required: [true, 'Conversation ID is required'],
    },
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: [true, 'Role is required'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      maxlength: [10000, 'Content cannot exceed 10000 characters'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      confidence: {
        type: Number,
        min: 0,
        max: 1,
        default: null,
      },
      source: {
        type: String,
        enum: ['ai', 'faq', 'fallback', 'system'],
        default: null,
      },
      tokensUsed: {
        type: Number,
        default: null,
      },
      responseTime: {
        type: Number,
        default: null,
      },
      isFallback: {
        type: Boolean,
        default: false,
      },
      relatedFAQs: [{
        type: String,
      }],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
messageSchema.index({ conversationId: 1, timestamp: -1 });
messageSchema.index({ role: 1 });
messageSchema.index({ 'metadata.source': 1 });
messageSchema.index({ createdAt: -1 });

// Static method to get messages by conversation
messageSchema.statics.findByConversation = function (
  conversationId: string,
  limit: number = 50
) {
  return this.find({ conversationId })
    .sort({ timestamp: 1 })
    .limit(limit)
    .lean();
};

// Static method to get recent messages for context
messageSchema.statics.getRecentForContext = function (
  conversationId: string,
  limit: number = 10
) {
  return this.find({ conversationId })
    .sort({ timestamp: -1 })
    .limit(limit)
    .select('role content timestamp')
    .lean();
};

const Message = mongoose.model<IMessageDocument, IMessageModel>('Message', messageSchema);

export default Message;
