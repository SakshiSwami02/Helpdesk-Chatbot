import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, verifyRefreshToken, decodeToken } from '../utils/jwt.js';
import { ITokenPayload } from '../types/index.js';
import AppError from '../utils/AppError.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: ITokenPayload;
      userDetails?: any;
    }
  }
}

/**
 * Middleware to authenticate JWT token from Authorization header or cookies
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from header or cookie
    const authHeader = req.headers.authorization;
    const tokenFromHeader = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : null;
    const tokenFromCookie = req.cookies?.accessToken;
    const token = tokenFromHeader || tokenFromCookie;

    if (!token) {
      throw AppError.unauthorized('Access token is required', 'TOKEN_MISSING');
    }

    // Verify token
    const decoded = verifyAccessToken(token);
    
    // Check if user still exists and is active
    const user = await User.findById(decoded.userId).select('isActive');
    
    if (!user) {
      throw AppError.unauthorized('User not found', 'USER_NOT_FOUND');
    }

    if (!user.isActive) {
      throw AppError.forbidden('Account is deactivated', 'ACCOUNT_INACTIVE');
    }

    // Attach user to request
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(AppError.unauthorized('Invalid or expired token', 'INVALID_TOKEN'));
    }
  }
};

/**
 * Middleware to check if user has required role
 */
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(AppError.unauthorized('Authentication required', 'AUTH_REQUIRED'));
      return;
    }

    if (!roles.includes(req.user.role)) {
      logger.warn(
        `User ${req.user.email} attempted to access admin resource without authorization`
      );
      next(
        AppError.forbidden(
          'You do not have permission to perform this action',
          'INSUFFICIENT_PERMISSIONS'
        )
      );
      return;
    }

    next();
  };
};

/**
 * Middleware to check if user is admin or superadmin
 */
export const requireAdmin = authorize('admin', 'superadmin');

/**
 * Middleware to check if user is superadmin only
 */
export const requireSuperAdmin = authorize('superadmin');

/**
 * Optional authentication - attaches user if token exists but doesn't block request
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token =
      req.headers.authorization?.substring(7) || req.cookies?.accessToken;

    if (token) {
      try {
        const decoded = verifyAccessToken(token);
        req.user = decoded;
      } catch {
        // Silently ignore invalid tokens in optional auth
      }
    }

    next();
  } catch (error) {
    next();
  }
};

/**
 * Middleware to verify refresh token
 */
export const verifyRefresh = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;

    if (!refreshToken) {
      throw AppError.badRequest('Refresh token is required', 'REFRESH_MISSING');
    }

    const decoded = verifyRefreshToken(refreshToken);
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(AppError.unauthorized('Invalid refresh token', 'INVALID_REFRESH'));
    }
  }
};

export default { authenticate, authorize, requireAdmin, requireSuperAdmin, optionalAuth, verifyRefresh };
