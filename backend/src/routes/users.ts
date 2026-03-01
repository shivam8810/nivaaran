import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/leaderboard', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'CITIZEN' },
      select: { id: true, name: true, avatar: true, civicScore: true, _count: { select: { reportedIssues: true } } },
      orderBy: { civicScore: 'desc' },
      take: 20,
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.get('/officers', requireRole('ADMIN', 'OFFICER'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const officers = await prisma.user.findMany({
      where: { role: { in: ['OFFICER', 'ADMIN'] } },
      select: { id: true, name: true, email: true, avatar: true, department: { select: { id: true, name: true } }, _count: { select: { assignedIssues: true } } },
    });
    res.json(officers);
  } catch (err) {
    next(err);
  }
});

router.patch('/profile', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, phone, avatar } = z.object({
      name: z.string().min(2).max(100).optional(),
      phone: z.string().optional(),
      avatar: z.string().optional(),
    }).parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: { name, phone, avatar },
      select: { id: true, name: true, email: true, phone: true, avatar: true, role: true, civicScore: true },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

export default router;
