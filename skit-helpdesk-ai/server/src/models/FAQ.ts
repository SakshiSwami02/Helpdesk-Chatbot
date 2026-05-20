import mongoose, { Schema, Document, Model } from 'mongoose';
import { IFAQ } from '../types/index.js';

interface IFAQDocument extends Omit<IFAQ, '_id'>, Document {}

interface IFAQModel extends Model<IFAQDocument> {
  searchByText(query: string, limit?: number): Promise<IFAQDocument[]>;
  findByCategory(category: string): Promise<IFAQDocument[]>;
  incrementUsage(faqId: string): Promise<void>;
  getTopFAQs(limit?: number): Promise<IFAQDocument[]>;
}

const faqSchema = new Schema<IFAQDocument, IFAQModel>(
  {
    question: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
      maxlength: [500, 'Question cannot exceed 500 characters'],
      index: 'text',
    },
    answer: {
      type: String,
      required: [true, 'Answer is required'],
      trim: true,
      maxlength: [5000, 'Answer cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'admissions',
        'fees',
        'timetable',
        'hostel',
        'placements',
        'scholarships',
        'exams',
        'departments',
        'contact',
        'faculty',
        'facilities',
        'general',
      ],
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    confidence: {
      type: Number,
      default: 0.8,
      min: 0,
      max: 1,
    },
    usage: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: String,
      required: [true, 'Creator ID is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound text index for search
faqSchema.index({ question: 'text', answer: 'text', tags: 'text' });
faqSchema.index({ category: 1, isActive: 1 });
faqSchema.index({ usage: -1 });

// Static method to search FAQs by text
faqSchema.statics.searchByText = function (query: string, limit: number = 5) {
  return this.find(
    { $text: { $search: query }, isActive: true },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .lean();
};

// Static method to find FAQs by category
faqSchema.statics.findByCategory = function (category: string) {
  return this.find({ category, isActive: true }).sort({ usage: -1 }).lean();
};

// Static method to increment usage count
faqSchema.statics.incrementUsage = async function (faqId: string) {
  await this.findByIdAndUpdate(faqId, { $inc: { usage: 1 } });
};

// Static method to get top FAQs
faqSchema.statics.getTopFAQs = function (limit: number = 10) {
  return this.find({ isActive: true })
    .sort({ usage: -1 })
    .limit(limit)
    .lean();
};

// Instance method to get preview
faqSchema.methods.getPreview = function (maxLength: number = 150) {
  return {
    id: this._id,
    question: this.question,
    answerPreview:
      this.answer.length > maxLength
        ? this.answer.substring(0, maxLength) + '...'
        : this.answer,
    category: this.category,
    tags: this.tags,
  };
};

const FAQ = mongoose.model<IFAQDocument, IFAQModel>('FAQ', faqSchema);

export default FAQ;
