import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { logger } from './lib/logger';
import { authRouter } from './routes/auth';
import { issuesRouter } from './routes/issues';
import { commentsRouter } from './routes/comments';
import { votesRouter } from './routes/votes';
import { mediaRouter } from './routes/media';
import { notificationsRouter } from './routes/notifications';
import { analyticsRouter } from './routes/analytics';
import { aiRouter } from './routes/ai';
import { adminRouter } from './routes/admin';
import usersRouter from './routes/users';
import departmentsRouter from './routes/departments';
import { errorHandler } from './middleware/errorHandler';
import { setupSocketHandlers } from './services/socketService';

dotenv.config();

const app = express();
const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 });
app.use('/api/', limiter);

app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));

app.use('/api/auth', authRouter);
app.use('/api/issues', issuesRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/votes', votesRouter);
app.use('/api/media', mediaRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/admin', adminRouter);
app.use('/api/users', usersRouter);
app.use('/api/departments', departmentsRouter);

setupSocketHandlers(io);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  logger.info(`Civic Platform API running on port ${PORT}`);
});

export default app;
