import { Router, Request, Response, NextFunction } from 'express';
import { body, query, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { io } from '../index';
import { AppError } from '../middleware/errorHandler';
import { auditService } from '../services/auditService';
import axios from 'axios';
import { IssueCategory, IssueSeverity, IssueStatus, Prisma } from '@prisma/client';

export const issuesRouter = Router();

// GET /api/issues - public list
issuesRouter.get('/', async (req: Request, res: Response) => {
  const { status, category: catQuery, page = '1', limit = '20', lat, lng, radius } = req.query as Record<string, string>;
  let category: string | undefined = undefined;
  if (catQuery) {
    let upper = catQuery.toUpperCase();
    const synonyms: Record<string, IssueCategory> = {
      LIGHTING: IssueCategory.ELECTRICITY,
      ROAD: IssueCategory.ROADS,
      TREE: IssueCategory.PARKS,
      TREES: IssueCategory.PARKS,
      TRAFFIC: IssueCategory.TRANSPORT,
    };
    if (synonyms[upper]) {
      upper = synonyms[upper];
    }
    if (Object.values(IssueCategory).includes(upper as IssueCategory)) {
      category = upper;
    }
  }
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where: any = {};
  if (status) where.status = status;
  if (category) where.category = category;
  if (lat && lng && radius) {
    const r = parseFloat(radius) / 111320; // approx degrees
    where.latitude = { gte: parseFloat(lat) - r, lte: parseFloat(lat) + r };
    where.longitude = { gte: parseFloat(lng) - r, lte: parseFloat(lng) + r };
  }

  const [issues, total] = await Promise.all([
    prisma.issue.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: [{ priorityScore: 'desc' }, { createdAt: 'desc' }],
      include: {
        createdBy: { select: { id: true, name: true, avatar: true } },
        media: { take: 1 },
        _count: { select: { votes: true, comments: true } },
      },
    }),
    prisma.issue.count({ where }),
  ]);

  res.json({ issues, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
});

// POST /api/issues - create issue
issuesRouter.post('/',
  authenticate,
  [
    body('title').trim().isLength({ min: 5, max: 200 }),
    body('description').trim().isLength({ min: 10 }),
    body('category')
      .trim()
      .notEmpty()
      .customSanitizer(val => {
        if (typeof val !== 'string') return val;
        let up = val.toUpperCase();
        // some legacy/synonym mappings
        const synonyms: Record<string, IssueCategory> = {
          LIGHTING: IssueCategory.ELECTRICITY,
          ROAD: IssueCategory.ROADS,
          TREE: IssueCategory.PARKS,
          TREES: IssueCategory.PARKS,
          TRAFFIC: IssueCategory.TRANSPORT,
        };
        if (synonyms[up]) return synonyms[up];
        return up;
      })
      .custom((val) => {
        if (!Object.values(IssueCategory).includes(val as IssueCategory)) {
          throw new Error('Invalid category');
        }
        return true;
      }),
    body('latitude').isFloat({ min: -90, max: 90 }).toFloat(),
    body('longitude').isFloat({ min: -180, max: 180 }).toFloat(),
    body('severity')
      .optional()
      .isIn(Object.values(IssueSeverity))
      .withMessage('Invalid severity'),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        // log for debugging invalid requests
        console.warn('Issue create validation failed:', errors.array());
        return res.status(400).json({ errors: errors.array() });
      }

      let { title, description, category, subcategory, severity, latitude, longitude, address } = req.body;
      const userId = (req as any).user.userId;

      // normalize category to enum, fallback to OTHER
      if (typeof category === 'string') {
        category = category.toUpperCase();
        if (!Object.values(IssueCategory).includes(category as IssueCategory)) {
          category = IssueCategory.OTHER;
        }
      }
      if (!severity) {
        severity = IssueSeverity.MEDIUM;
      }

      // AI priority scoring
      let priorityScore = 50;
      try {
        // AI service expects lower-case category keywords
        const aiRes = await axios.post(`${process.env.AI_SERVICE_URL}/priority-score`, {
          description,
          category: String(category).toLowerCase(),
          severity,
          latitude,
          longitude,
        });
        priorityScore = aiRes.data.score;
      } catch (e) { /* fallback to default */ }

      // Auto-assign to department based on category
      const department = await prisma.department.findUnique({
        where: { name: category as string },
      });

      const issue = await prisma.issue.create({
        data: {
          title,
          description,
          category,
          subcategory,
          severity,
          latitude,
          longitude,
          address,
          priorityScore,
          createdById: userId,
          departmentId: department?.id,
        },
        include: {
          createdBy: { select: { id: true, name: true, avatar: true } },
          media: true,
        },
      });

      // Initial timeline entry
      await prisma.issueTimeline.create({
        data: { issueId: issue.id, status: IssueStatus.OPEN, note: 'Issue submitted by citizen' },
      });

      // Boost civic score
      await prisma.user.update({ where: { id: userId }, data: { civicScore: { increment: 10 } } });

      // Emit realtime event
      io.emit('issue:created', issue);

      res.status(201).json(issue);
    } catch (error: any) {
      // catch Prisma validation errors and surface as 400
      if (error instanceof Prisma.PrismaClientValidationError || error instanceof Prisma.PrismaClientKnownRequestError) {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  }
);

// GET /api/issues/user/my - own issues (must be before /:id)
issuesRouter.get('/user/my', authenticate, async (req: Request, res: Response) => {
  const userId = (req as any).user?.userId || (req as any).user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Missing user context' });
  }
  const issues = await prisma.issue.findMany({
    where: { createdById: userId },
    orderBy: { createdAt: 'desc' },
    include: { media: { take: 1 }, _count: { select: { votes: true, comments: true } } },
  });
  res.json(issues);
});

// GET /api/issues/:id
issuesRouter.get('/:id', async (req: Request, res: Response) => {
  const issue = await prisma.issue.findUnique({
    where: { id: req.params.id },
    include: {
      createdBy: { select: { id: true, name: true, avatar: true } },
      assignedTo: { select: { id: true, name: true, avatar: true } },
      department: true,
      media: true,
      timeline: { include: { officer: { select: { id: true, name: true } } }, orderBy: { timestamp: 'asc' } },
      comments: {
        where: { isOfficer: false },
        include: { user: { select: { id: true, name: true, avatar: true, role: true } } },
        orderBy: { createdAt: 'asc' },
      },
      _count: { select: { votes: true, comments: true } },
    },
  });
  if (!issue) throw new AppError('Issue not found', 404);
  res.json(issue);
});

// PATCH /api/issues/:id/status - officer/admin only
issuesRouter.patch('/:id/status',
  authenticate,
  authorize('OFFICER', 'ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status, note } = req.body;
      const officerId = (req as any).user.userId;
      const issueId = req.params.id;

      const issue = await prisma.issue.update({
        where: { id: issueId },
        data: { status, updatedAt: new Date() },
      });

      await prisma.issueTimeline.create({
        data: { issueId: issue.id, status, note, officerId },
      });

      // Log the action in audit trail
      await auditService.logAction(
        officerId,
        'UPDATE_ISSUE_STATUS',
        'ISSUE',
        issueId,
        {
          newStatus: status,
          issueTitle: issue.title,
          note,
        }
      );

      // Notify citizen
      await prisma.notification.create({
        data: {
          userId: issue.createdById,
          type: 'STATUS_UPDATE',
          title: 'Issue Status Updated',
          text: `Your issue "${issue.title}" status changed to ${status}`,
          link: `/citizen/issue/${issue.id}`,
        },
      });

      io.to(`issue:${issue.id}`).emit('issue:updated', issue);
      io.to(`user:${issue.createdById}`).emit('notification', { type: 'STATUS_UPDATE' });

      res.json(issue);
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /api/issues/:id/assign
issuesRouter.patch('/:id/assign',
  authenticate,
  authorize('OFFICER', 'ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { officerId, departmentId } = req.body;
      const assigningOfficerId = (req as any).user.userId;
      const issueId = req.params.id;

      const issue = await prisma.issue.update({
        where: { id: issueId },
        data: { assignedToId: officerId, departmentId },
      });

      // Log the action in audit trail
      await auditService.logAction(
        assigningOfficerId,
        'ASSIGN_ISSUE',
        'ISSUE',
        issueId,
        {
          assignedToOfficerId: officerId,
          departmentId,
          issueTitle: issue.title,
        }
      );

      io.to(`issue:${issue.id}`).emit('issue:updated', issue);
      res.json(issue);
    } catch (error) {
      next(error);
    }
  }
);
