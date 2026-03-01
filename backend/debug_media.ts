import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const issues = await prisma.issue.findMany({
        include: { media: true },
        orderBy: { createdAt: 'desc' },
        take: 5
    });
    console.log(JSON.stringify(issues, null, 2));
}
main().finally(() => prisma.$disconnect());
