import { prisma } from '../lib/prisma';
import { logger } from '../lib/logger';

export async function notifyIssueUpdate(
  userId: string,
  issueId: string,
  issueTitle: string,
  status: string
) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type: 'STATUS_UPDATE',
        title: 'Issue Status Updated',
        text: `Your reported issue "${issueTitle}" is now ${status.replace('_', ' ')}.`,
        link: `/citizen/issues/${issueId}`,
      },
    });
  } catch (err) {
    logger.error('Failed to create notification:', err);
  }
}

export async function notifyAssignment(
  officerId: string,
  issueId: string,
  issueTitle: string
) {
  try {
    await prisma.notification.create({
      data: {
        userId: officerId,
        type: 'ASSIGNMENT',
        title: 'New Issue Assigned',
        text: `Issue "${issueTitle}" has been assigned to you.`,
        link: `/authority/issues/${issueId}`,
      },
    });
  } catch (err) {
    logger.error('Failed to create assignment notification:', err);
  }
}
