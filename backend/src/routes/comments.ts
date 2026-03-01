import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';
import { io } from '../index';

export const commentsRouter = Router();

commentsRouter.post('/',
  authenticate,
  [body('issueId').notEmpty(), body('text').trim().isLength({ min: 1, max: 1000 })],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { issueId, text, mediaUrl } = req.body;
      const userId = (req as any).user.userId;

      const comment = await prisma.comment.create({
        data: { issueId, userId, text, mediaUrl },
        include: { user: { select: { id: true, name: true, avatar: true, role: true } } },
      });

      const issue = await prisma.issue.findUnique({ where: { id: issueId } });
      if (issue && issue.createdById !== userId) {
        await prisma.notification.create({
          data: {
            userId: issue.createdById,
            type: 'COMMENT',
            title: 'New Comment',
            text: `New comment on your issue "${issue.title}"`,
            link: `/citizen/issues/${issueId}`,
          },
        });
        io.to(`user:${issue.createdById}`).emit('notification', { type: 'COMMENT' });
      }

      io.to(`issue:${issueId}`).emit('comment:new', comment);
      res.status(201).json(comment);
    } catch (error) {
      next(error);
    }
  }
);
