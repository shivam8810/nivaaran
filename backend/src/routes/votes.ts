import { Router, Request, Response } from 'express';
import { VoteType } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const votesRouter = Router();

votesRouter.post('/', authenticate, async (req: Request, res: Response) => {
  const { issueId } = req.body;
  const voteType = String(req.body.type || 'UPVOTE').toUpperCase();
  if (!Object.values(VoteType).includes(voteType as VoteType)) {
    throw new AppError('Invalid vote type', 400);
  }

  const userId = (req as any).user.userId;

  const existing = await prisma.vote.findUnique({ where: { issueId_userId: { issueId, userId } } });
  if (existing) {
    await prisma.vote.delete({ where: { id: existing.id } });
    await prisma.issue.update({ where: { id: issueId }, data: { priorityScore: { decrement: 5 } } });
    return res.json({ voted: false });
  }

  await prisma.vote.create({ data: { issueId, userId, type: voteType as VoteType } });
  await prisma.issue.update({ where: { id: issueId }, data: { priorityScore: { increment: 5 } } });
  res.json({ voted: true });
});
