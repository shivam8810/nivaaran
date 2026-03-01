import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const media = await prisma.issueMedia.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10
    });
    console.log(JSON.stringify(media, null, 2));
}
main().finally(() => prisma.$disconnect());
