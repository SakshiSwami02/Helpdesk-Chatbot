import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';

// Load environment variables
dotenv.config();

import connectDB from './config/database.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/index.js';
import {
  helmetConfig,
  corsConfig,
  mongoSanitizeConfig,
  xssProtection,
  apiLimiter,
} from './middleware/index.js';
import logger, { stream } from './utils/logger.js';

// Create Express app
const app = express();

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmetConfig);
app.use(corsConfig);
app.use(mongoSanitizeConfig);
app.use(xssProtection);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Compression middleware
app.use(compression());

// HTTP request logging
app.use(morgan('combined', { stream }));

// Rate limiting
app.use('/api/', apiLimiter);

// API Routes
app.use('/api', routes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'SKIT College Helpdesk AI API',
    version: '1.0.0',
    description: 'AI-powered college helpdesk chatbot system',
    documentation: '/api/health',
    status: 'operational',
  });
});

// 404 handler for undefined routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running on http://${HOST}:${PORT}`);
  logger.info(`📚 API Documentation: http://${HOST}:${PORT}/api/health`);
  logger.info(`🤖 AI Service: ${process.env.OPENAI_API_KEY ? 'Enabled' : 'Disabled (FAQs only)'}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
  logger.error(err.name, err.message);
  
  // Close server & exit process
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  logger.error(err.name, err.message);
  
  process.exit(1);
});

// Graceful shutdown on SIGTERM
process.on('SIGTERM', () => {
  logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully...');
  
  server.close(() => {
    logger.info('💥 Process terminated!');
  });
});

export default app;
