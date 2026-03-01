import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '../lib/logger';

export const setupSocketHandlers = (io: Server) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
        (socket as any).userId = payload.userId;
      } catch {}
    }
    next();
  });

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId;
    if (userId) socket.join(`user:${userId}`);
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('join:issue', (issueId: string) => socket.join(`issue:${issueId}`));
    socket.on('leave:issue', (issueId: string) => socket.leave(`issue:${issueId}`));

    socket.on('disconnect', () => logger.info(`Socket disconnected: ${socket.id}`));
  });
};
