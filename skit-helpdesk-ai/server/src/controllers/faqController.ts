import { Request, Response } from 'express';
import FAQ from '../models/FAQ.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

class FAQController {
  /**
   * Get all FAQs with pagination and filtering
   */
  getAllFAQs = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      sort = 'usage',
      order = 'desc',
    } = req.query;

    const query: any = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search as string };
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortField = sort as string;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    let faqsQuery = FAQ.find(query)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit as string));

    if (search) {
      faqsQuery = faqsQuery.select('question answer category tags usage confidence score');
    }

    const [faqs, total] = await Promise.all([
      faqsQuery.lean(),
      FAQ.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: { faqs },
      meta: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  });

  /**
   * Get single FAQ by ID
   */
  getFAQById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const faq = await FAQ.findById(id);

    if (!faq) {
      throw AppError.notFound('FAQ not found', 'FAQ_NOT_FOUND');
    }

    // Increment usage when viewed
    await FAQ.incrementUsage(id);

    res.json({
      success: true,
      data: { faq },
    });
  });

  /**
   * Get FAQs by category
   */
  getFAQsByCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { category } = req.params;

    const faqs = await FAQ.findByCategory(category);

    res.json({
      success: true,
      data: { faqs },
    });
  });

  /**
   * Search FAQs
   */
  searchFAQs = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { q, limit = 5 } = req.query;

    if (!q) {
      throw AppError.badRequest('Search query is required', 'QUERY_REQUIRED');
    }

    const faqs = await FAQ.searchByText(q as string, parseInt(limit as string));

    res.json({
      success: true,
      data: { faqs },
    });
  });

  /**
   * Get all categories
   */
  getCategories = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
    const categories = [
      { id: 'admissions', name: 'Admissions', description: 'Admission process and requirements' },
      { id: 'fees', name: 'Fees & Payments', description: 'Fee structure and payment methods' },
      { id: 'timetable', name: 'Timetable', description: 'Class schedules and timetables' },
      { id: 'hostel', name: 'Hostel', description: 'Hostel facilities and accommodation' },
      { id: 'placements', name: 'Placements', description: 'Placement and career opportunities' },
      { id: 'scholarships', name: 'Scholarships', description: 'Scholarship programs and eligibility' },
      { id: 'exams', name: 'Exams', description: 'Examination schedules and results' },
      { id: 'departments', name: 'Departments', description: 'Department information' },
      { id: 'contact', name: 'Contact', description: 'Contact information' },
      { id: 'faculty', name: 'Faculty', description: 'Faculty information' },
      { id: 'facilities', name: 'Facilities', description: 'Campus facilities' },
      { id: 'general', name: 'General', description: 'General information' },
    ];

    res.json({
      success: true,
      data: { categories },
    });
  });

  /**
   * Get top FAQs
   */
  getTopFAQs = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { limit = 10 } = req.query;

    const faqs = await FAQ.getTopFAQs(parseInt(limit as string));

    res.json({
      success: true,
      data: { faqs },
    });
  });

  /**
   * Create new FAQ (admin only)
   */
  createFAQ = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { question, answer, category, tags, confidence } = req.body;
    const { userId } = req.user!;

    const faq = await FAQ.create({
      question,
      answer,
      category,
      tags: tags || [],
      confidence: confidence || 0.8,
      usage: 0,
      isActive: true,
      createdBy: userId,
    });

    logger.info(`FAQ created by ${userId}: ${question.substring(0, 50)}...`);

    res.status(201).json({
      success: true,
      message: 'FAQ created successfully',
      data: { faq },
    });
  });

  /**
   * Update FAQ (admin only)
   */
  updateFAQ = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { question, answer, category, tags, confidence, isActive } = req.body;

    const faq = await FAQ.findById(id);

    if (!faq) {
      throw AppError.notFound('FAQ not found', 'FAQ_NOT_FOUND');
    }

    // Update fields
    if (question) faq.question = question;
    if (answer) faq.answer = answer;
    if (category) faq.category = category;
    if (tags) faq.tags = tags;
    if (typeof confidence === 'number') faq.confidence = confidence;
    if (typeof isActive === 'boolean') faq.isActive = isActive;

    await faq.save();

    logger.info(`FAQ updated: ${id}`);

    res.json({
      success: true,
      message: 'FAQ updated successfully',
      data: { faq },
    });
  });

  /**
   * Delete FAQ (admin only)
   */
  deleteFAQ = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const faq = await FAQ.findById(id);

    if (!faq) {
      throw AppError.notFound('FAQ not found', 'FAQ_NOT_FOUND');
    }

    // Soft delete
    faq.isActive = false;
    await faq.save();

    logger.info(`FAQ deleted: ${id}`);

    res.json({
      success: true,
      message: 'FAQ deleted successfully',
    });
  });
}

export default new FAQController();
