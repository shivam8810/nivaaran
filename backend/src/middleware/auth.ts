import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';

export interface AuthUser {
  id: string;
  userId: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) throw new AppError('Authentication required', 401);
  try {
    const payload = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET!) as { userId?: string; id?: string; role: string };
    const uid = payload.userId || payload.id;
    if (!uid) throw new AppError('Invalid token payload', 401);
    (req as AuthRequest).user = {
      id: uid,
      userId: uid,
      role: payload.role || 'CITIZEN',
    };
    next();
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }
};

export const authorize = (...roles: string[]) => (req: Request, _res: Response, next: NextFunction) => {
  const user = (req as AuthRequest).user;
  if (!user) throw new AppError('Authentication required', 401);
  if (!roles.includes(user.role)) throw new AppError('Insufficient permissions', 403);
  next();
};

// Backward-compatible aliases used in some routes.
export const authMiddleware = authenticate;
export const requireRole = (...roles: string[]) => [authenticate, authorize(...roles)];
