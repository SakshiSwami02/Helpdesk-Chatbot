import { IAppError } from '../types/index.js';

class AppError extends Error implements IAppError {
  public statusCode: number;
  public isOperational: boolean;
  public code: string;

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    code: string = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);

    // Set the prototype explicitly for instanceof checks
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static badRequest(message: string = 'Bad Request', code: string = 'BAD_REQUEST'): AppError {
    return new AppError(message, 400, true, code);
  }

  static unauthorized(
    message: string = 'Unauthorized',
    code: string = 'UNAUTHORIZED'
  ): AppError {
    return new AppError(message, 401, true, code);
  }

  static forbidden(message: string = 'Forbidden', code: string = 'FORBIDDEN'): AppError {
    return new AppError(message, 403, true, code);
  }

  static notFound(message: string = 'Not Found', code: string = 'NOT_FOUND'): AppError {
    return new AppError(message, 404, true, code);
  }

  static conflict(message: string = 'Conflict', code: string = 'CONFLICT'): AppError {
    return new AppError(message, 409, true, code);
  }

  static validation(
    message: string = 'Validation Error',
    code: string = 'VALIDATION_ERROR'
  ): AppError {
    return new AppError(message, 422, true, code);
  }

  static tooManyRequests(
    message: string = 'Too Many Requests',
    code: string = 'RATE_LIMIT'
  ): AppError {
    return new AppError(message, 429, true, code);
  }

  static internal(
    message: string = 'Internal Server Error',
    code: string = 'INTERNAL_ERROR'
  ): AppError {
    return new AppError(message, 500, false, code);
  }
}

export default AppError;
