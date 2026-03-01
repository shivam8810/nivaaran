import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create departments
  const departments = await Promise.all([
    prisma.department.create({ data: { name: 'Roads & Infrastructure', jurisdiction: 'Citywide' } }),
    prisma.department.create({ data: { name: 'Water & Utilities', jurisdiction: 'Citywide' } }),
    prisma.department.create({ data: { name: 'Street Lighting', jurisdiction: 'Citywide' } }),
    prisma.department.create({ data: { name: 'Waste Management', jurisdiction: 'Citywide' } }),
  ]);

  // Create users
  const adminPw = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.create({
    data: { name: 'Admin User', email: 'admin@civic.gov', password: adminPw, role: 'ADMIN' },
  });

  const officerPw = await bcrypt.hash('officer123', 12);
  const officer = await prisma.user.create({
    data: { name: 'Officer Kim', email: 'kim@civic.gov', password: officerPw, role: 'OFFICER' },
  });

  const citizenPw = await bcrypt.hash('citizen123', 12);
  const citizen = await prisma.user.create({
    data: { name: 'John Smith', email: 'john@example.com', password: citizenPw, role: 'CITIZEN', civicScore: 75 },
  });

  // Link officer to department
  await prisma.departmentOfficer.create({
    data: { userId: officer.id, departmentId: departments[0].id },
  });

  // Create sample issues
  const categories = ['road', 'water', 'lighting', 'waste', 'trees', 'traffic'];
  const statuses = ['PENDING', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED'];
  const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  const sampleTitles = [
    'Large pothole causing vehicle damage',
    'Broken water main flooding street',
    'Streetlight outage for 2 weeks',
    'Overflowing garbage bins',
    'Fallen tree blocking road',
    'Faulty traffic signal',
    'Cracked sidewalk near school',
    'Sewer overflow in residential area',
    'Vandalized public bench',
    'Missing road sign at intersection',
  ];

  for (let i = 0; i < sampleTitles.length; i++) {
    const issue = await prisma.issue.create({
      data: {
        title: sampleTitles[i],
        description: `Detailed description of the issue: ${sampleTitles[i]}. Citizens have been affected by this problem for several days. Immediate attention is required.`,
        category: categories[i % categories.length],
        severity: severities[i % severities.length] as any,
        status: statuses[i % statuses.length] as any,
        latitude: 40.712 + (Math.random() - 0.5) * 0.05,
        longitude: -74.006 + (Math.random() - 0.5) * 0.05,
        address: `${100 + i * 10} Example Street`,
        priorityScore: 20 + Math.random() * 80,
        createdById: citizen.id,
        departmentId: departments[i % departments.length].id,
      },
    });

    await prisma.issueTimeline.create({
      data: { issueId: issue.id, status: 'PENDING', note: 'Issue reported by citizen' },
    });

    if (i % 3 === 0) {
      await prisma.vote.create({ data: { issueId: issue.id, userId: citizen.id, type: 'upvote' } });
    }
  }

  console.log('Seed complete!');
  console.log('Test accounts:');
  console.log('  Admin: admin@civic.gov / admin123');
  console.log('  Officer: kim@civic.gov / officer123');
  console.log('  Citizen: john@example.com / citizen123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
