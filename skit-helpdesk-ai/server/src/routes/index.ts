import { Router } from 'express';
import authRoutes from './authRoutes.js';
import chatRoutes from './chatRoutes.js';
import faqRoutes from './faqRoutes.js';
import userRoutes from './userRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

/**
 * API Routes
 */
router.use('/auth', authRoutes);
router.use('/chat', chatRoutes);
router.use('/faqs', faqRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);

/**
 * Health check route
 */
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  });
});

export default router;
