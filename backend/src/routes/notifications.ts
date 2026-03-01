import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

export const notificationsRouter = Router();

notificationsRouter.get('/', authenticate, async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;
  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json(notifications);
});

notificationsRouter.patch('/:id/read', authenticate, async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;
  const result = await prisma.notification.updateMany({
    where: { id: req.params.id, userId },
    data: { read: true },
  });
  res.json({ ok: result.count > 0 });
});

notificationsRouter.patch('/read-all', authenticate, async (req: Request, res: Response) => {
  const userId = (req as any).user.userId;
  const result = await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
  res.json({ updated: result.count });
});
