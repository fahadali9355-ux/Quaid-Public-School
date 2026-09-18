import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { User } from '@prisma/client';
import cache from '../lib/cache';

export interface AuthRequest extends Request {
  user?: User;
}

export const verifyToken = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'No token provided or invalid format' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as { id: string };

    const cacheKey = `auth:user:${decoded.id}`;
    let user = cache.get<User>(cacheKey);

    if (!user) {
      user = await prisma.user.findUnique({
        where: { id: decoded.id }
      });

      if (!user) {
        res.status(404).json({ message: 'User not found' });
        return;
      }

      // Cache user in memory for 180 seconds (3 mins)
      cache.set(cacheKey, user, 180);
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Verify token error:', error);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: `Access denied. Requires one of: ${roles.join(', ')}` });
      return;
    }

    next();
  };
};
