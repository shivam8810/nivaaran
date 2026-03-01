import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

export const authRouter = Router();

const signToken = (userId: string, role: string) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET!, { expiresIn: '7d' });

// POST /api/auth/register
authRouter.post('/register',
  [
    body('name').trim().notEmpty(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { name, email, password, phone } = req.body;
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new AppError('Email already registered', 409);

      const hashed = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: { name, email, passwordHash: hashed, phone },
        select: { id: true, name: true, email: true, role: true, civicScore: true, createdAt: true },
      });

      const token = signToken(user.id, user.role);
      res.status(201).json({ user, token });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/login
authRouter.post('/login',
  [body('email').isEmail(), body('password').notEmpty()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const email = req.body.email.toLowerCase().trim();
      const password = req.body.password;
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) throw new AppError('Invalid email or password', 401);

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) throw new AppError('Invalid email or password', 401);

      const token = signToken(user.id, user.role);
      const { passwordHash: _, ...safeUser } = user;
      res.json({ user: safeUser, token });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/auth/me
authRouter.get('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) throw new AppError('Unauthorized', 401);
    const payload = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET!) as { userId: string };
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, role: true, civicScore: true, avatar: true, department: { select: { id: true, name: true } } },
    });
    if (!user) throw new AppError('User not found', 404);
    res.json({ user });
  } catch (error) {
    next(error);
  }
});
