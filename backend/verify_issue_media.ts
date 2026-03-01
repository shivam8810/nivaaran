import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const issueId = 'cmm72k0oo00079wr4xoj3s42u';
    const issue = await prisma.issue.findUnique({
        where: { id: issueId },
        include: { media: true }
    });
    console.log('Issue found:', !!issue);
    if (issue) {
        console.log('Media count:', issue.media.length);
        console.log('Media URLs:', issue.media.map(m => m.url));
    }
}
main().finally(() => prisma.$disconnect());
