import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🧹 Clearing demo data...');

    // Delete all related records
    await prisma.vote.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.issueTimeline.deleteMany();
    await prisma.issueMedia.deleteMany();
    await prisma.issue.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.analytics.deleteMany();
    await prisma.refreshToken.deleteMany();

    // Keep admin user, delete all citizens and officers
    const deletedUsers = await prisma.user.deleteMany({
        where: {
            role: {
                not: 'ADMIN',
            },
        },
    });

    // Delete all departments
    await prisma.department.deleteMany();

    console.log(`✅ Deleted ${deletedUsers.count} dummy users (citizens/officers).`);
    console.log('✅ Deleted all fake issues, timelines, and analytics.');
    console.log('✅ Kept the master ADMIN account intact.');
    console.log('Platform is now a clean slate ready for manual testing!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
