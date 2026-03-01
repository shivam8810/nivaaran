import { PrismaClient, Role, IssueCategory, IssueSeverity, IssueStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Nivaaran database (Clean Slate)...');

  // ─── Departments ─────────────────────────────────────────
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { name: 'Roads & Infrastructure' },
      update: {},
      create: { name: 'Roads & Infrastructure', jurisdiction: 'City-wide', slaHours: 72 },
    }),
    prisma.department.upsert({
      where: { name: 'Water & Sanitation' },
      update: {},
      create: { name: 'Water & Sanitation', jurisdiction: 'City-wide', slaHours: 48 },
    }),
    prisma.department.upsert({
      where: { name: 'Parks & Recreation' },
      update: {},
      create: { name: 'Parks & Recreation', jurisdiction: 'City-wide', slaHours: 120 },
    }),
    prisma.department.upsert({
      where: { name: 'Public Safety' },
      update: {},
      create: { name: 'Public Safety', jurisdiction: 'City-wide', slaHours: 24 },
    }),
    prisma.department.upsert({
      where: { name: 'Electricity & Utilities' },
      update: {},
      create: { name: 'Electricity & Utilities', jurisdiction: 'City-wide', slaHours: 36 },
    }),
  ]);

  console.log(`✅ Created ${departments.length} departments`);

  // ─── Admin User ──────────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash('admin123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@nivaaran.gov' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@nivaaran.gov',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      emailVerified: true,
      civicScore: 500,
    },
  });

  console.log('✅ Created admin user');

  console.log('\n🎉 Database setup complete!');
  console.log('\nAdmin Credentials:');
  console.log('  Email:    admin@nivaaran.gov');
  console.log('  Password: admin123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
