import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const adminRouter = Router();

// Protect all admin routes
adminRouter.use(authenticate, authorize('ADMIN'));

// Get all users (Citizens and Officers)
adminRouter.get('/users', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                department: { select: { name: true } },
                isActive: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ users });
    } catch (error) {
        next(error);
    }
});

// Create an Officer account
adminRouter.post('/officers', [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('departmentName').trim().notEmpty().withMessage('Department Name is required'),
], async (req: Request, res: Response, next: NextFunction) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, password, departmentName } = req.body;

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) throw new AppError('Email already in use', 400);

        // Upsert the department so we don't have to manually create it first
        const department = await prisma.department.upsert({
            where: { name: departmentName.toUpperCase() },
            update: {},
            create: { name: departmentName.toUpperCase() },
        });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const officer = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                role: 'OFFICER',
                departmentId: department.id,
            },
            select: { id: true, name: true, email: true, role: true, department: true }
        });

        res.status(201).json({ message: 'Officer account created successfully', officer });
    } catch (error) {
        next(error);
    }
});

// Update Officer's department assignment
adminRouter.patch('/officers/:userId/department', [
    body('departmentName').optional().trim(),
], async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { userId } = req.params;
        const { departmentName } = req.body;

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new AppError('Officer not found', 404);
        if (user.role !== 'OFFICER') throw new AppError('Can only assign officers', 400);

        let departmentId: string | null = null;

        // If departmentName provided, find or create the department
        if (departmentName) {
            const department = await prisma.department.upsert({
                where: { name: departmentName.toUpperCase() },
                update: {},
                create: { name: departmentName.toUpperCase() },
            });
            departmentId = department.id;
        }

        // Update officer's department
        const updatedOfficer = await prisma.user.update({
            where: { id: userId },
            data: { departmentId },
            select: { id: true, name: true, email: true, role: true, department: true }
        });

        res.json({ message: `Officer department updated to ${departmentName || 'None'}`, officer: updatedOfficer });
    } catch (error) {
        next(error);
    }
});

// Soft-delete an Officer account (preserves audit trail)
adminRouter.delete('/officers/:userId', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { userId } = req.params;
        const adminId = (req as any).user.id; // Get the admin who is deleting

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new AppError('Officer not found', 404);
        if (user.role !== 'OFFICER') throw new AppError('Can only delete officers', 400);

        // Soft delete: mark with deletedAt timestamp, unassign issues
        await prisma.user.update({
            where: { id: userId },
            data: { 
                deletedAt: new Date(),
                departmentId: null,
            }
        });

        // Unassign all issues from this officer
        await prisma.issue.updateMany({
            where: { assignedToId: userId },
            data: { assignedToId: null },
        });

        // Create audit log entry
        await prisma.auditLog.create({
            data: {
                userId: adminId,
                action: 'DELETE_OFFICER',
                entity: 'USER',
                entityId: userId,
                details: JSON.stringify({
                    deletedOfficerName: user.name,
                    deletedOfficerEmail: user.email,
                    deletedAt: new Date().toISOString(),
                    issuesUnassigned: true,
                }),
            },
        });

        res.json({ message: 'Officer account deleted successfully and preserved in audit log' });
    } catch (error) {
        next(error);
    }
});

// Get all removed officers (soft deleted)
adminRouter.get('/officers/removed', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const removedOfficers = await prisma.user.findMany({
            where: {
                role: 'OFFICER',
                deletedAt: { not: null },
            },
            select: {
                id: true,
                name: true,
                email: true,
                department: { select: { name: true } },
                deletedAt: true,
                auditLogs: {
                    take: 1,
                    orderBy: { timestamp: 'desc' },
                    select: { timestamp: true, action: true },
                },
                createdAt: true,
            },
            orderBy: { deletedAt: 'desc' },
        });

        res.json({ removedOfficers });
    } catch (error) {
        next(error);
    }
});

// Get audit logs for a specific officer
adminRouter.get('/officers/:userId/audit-logs', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { userId } = req.params;

        const auditLogs = await prisma.auditLog.findMany({
            where: { userId },
            orderBy: { timestamp: 'desc' },
            take: 50,
        });

        res.json({ auditLogs });
    } catch (error) {
        next(error);
    }
});