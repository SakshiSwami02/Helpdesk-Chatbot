import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';
import { IAppError } from '../types/index.js';

/**
 * Global error handling middleware
 */
const errorHandler = (
  err: IAppError | Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error = err;

  // Log error
  if (error instanceof AppError && error.isOperational) {
    logger.warn(`${error.statusCode} - ${error.message} - ${req.originalUrl} - ${req.method}`);
  } else {
    logger.error('Unexpected error:', {
      error: error.message,
      stack: error.stack,
      url: req.originalUrl,
      method: req.method,
      body: req.body,
    });
  }

  // Mongoose bad ObjectId
  if (error.name === 'CastError') {
    const message = 'Resource not found';
    error = AppError.notFound(message, 'INVALID_ID');
  }

  // Mongoose duplicate key
  if ((error as any).code === 11000) {
    const field = Object.keys((error as any).keyValue)[0];
    const message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    error = AppError.conflict(message, 'DUPLICATE_FIELD');
  }

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const message = Object.values((error as any).errors)
      .map((val: any) => val.message)
      .join(', ');
    error = AppError.validation(message, 'VALIDATION_ERROR');
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    error = AppError.unauthorized('Invalid token', 'INVALID_TOKEN');
  }

  if (error.name === 'TokenExpiredError') {
    error = AppError.unauthorized('Token expired', 'TOKEN_EXPIRED');
  }

  // Default error values
  const statusCode = (error as IAppError).statusCode || 500;
  const message = error.message || 'Internal Server Error';
  const code = (error as IAppError).code || 'INTERNAL_ERROR';
  const isOperational = (error as IAppError).isOperational !== false;

  // Prepare response
  const response: any = {
    success: false,
    error: message,
    code,
  };

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development' && !isOperational) {
    response.stack = error.stack;
  }

  res.status(statusCode).json(response);
};

/**
 * 404 Not Found handler for undefined routes
 */
export const notFound = (req: Request, res: Response, next: NextFunction): void => {
  const error = AppError.notFound(
    `Route ${req.originalUrl} not found`,
    'ROUTE_NOT_FOUND'
  );
  next(error);
};

export default errorHandler;
