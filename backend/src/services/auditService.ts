import { prisma } from '../lib/prisma';

export const auditService = {
  /**
   * Log an action performed by a user
   */
  async logAction(
    userId: string,
    action: string,
    entity: string,
    entityId: string,
    details?: Record<string, any>
  ) {
    try {
      await prisma.auditLog.create({
        data: {
          userId,
          action,
          entity,
          entityId,
          details: JSON.stringify(details || {}),
        },
      });
    } catch (error) {
      // Log service errors but don't throw to prevent disrupting main operations
      console.error('Failed to create audit log:', error);
    }
  },

  /**
   * Get audit logs for a specific user
   */
  async getUserAuditLogs(userId: string, limit: number = 50) {
    return prisma.auditLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
  },

  /**
   * Get audit logs for a specific entity
   */
  async getEntityAuditLogs(entity: string, entityId: string, limit: number = 50) {
    return prisma.auditLog.findMany({
      where: { entity, entityId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
  },

  /**
   * Get audit logs for specific action
   */
  async getActionAuditLogs(action: string, limit: number = 50) {
    return prisma.auditLog.findMany({
      where: { action },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
  },
};
