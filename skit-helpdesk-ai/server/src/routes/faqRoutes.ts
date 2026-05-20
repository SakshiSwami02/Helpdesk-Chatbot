import { Router } from 'express';
import { faqController } from '../controllers/index.js';
import {
  authenticate,
  requireAdmin,
} from '../middleware/index.js';
import {
  createValidator,
  validateFAQ,
} from '../middleware/index.js';

const router = Router();

/**
 * @route   GET /api/faqs
 * @desc    Get all FAQs with pagination
 * @access  Public
 */
router.get('/', faqController.getAllFAQs);

/**
 * @route   GET /api/faqs/search
 * @desc    Search FAQs
 * @access  Public
 */
router.get('/search', faqController.searchFAQs);

/**
 * @route   GET /api/faqs/categories
 * @desc    Get all FAQ categories
 * @access  Public
 */
router.get('/categories', faqController.getCategories);

/**
 * @route   GET /api/faqs/top
 * @desc    Get top/most popular FAQs
 * @access  Public
 */
router.get('/top', faqController.getTopFAQs);

/**
 * @route   GET /api/faqs/category/:category
 * @desc    Get FAQs by category
 * @access  Public
 */
router.get('/category/:category', faqController.getFAQsByCategory);

/**
 * @route   GET /api/faqs/:id
 * @desc    Get a specific FAQ
 * @access  Public
 */
router.get('/:id', faqController.getFAQById);

/**
 * @route   POST /api/faqs
 * @desc    Create a new FAQ
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authenticate,
  requireAdmin,
  createValidator(validateFAQ),
  faqController.createFAQ
);

/**
 * @route   PUT /api/faqs/:id
 * @desc    Update a FAQ
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  createValidator(validateFAQ),
  faqController.updateFAQ
);

/**
 * @route   DELETE /api/faqs/:id
 * @desc    Delete a FAQ
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, requireAdmin, faqController.deleteFAQ);

export default router;
