import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const users = await prisma.user.count();
    const issues = await prisma.issue.count();
    const depts = await prisma.department.count();
    console.log(`Users: ${users}`);
    console.log(`Issues: ${issues}`);
    console.log(`Departments: ${depts}`);
    const allIssues = await prisma.issue.findMany({ select: { id: true, title: true, status: true } });
    console.log('Issues List:', JSON.stringify(allIssues, null, 2));
}
main().catch(console.error).finally(() => prisma.$disconnect());
