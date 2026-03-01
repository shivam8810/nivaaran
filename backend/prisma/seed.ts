import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create all departments first
  const departments = {
    roads: await prisma.department.upsert({
      where: { name: "ROADS" },
      update: {},
      create: { name: "ROADS", description: "Roads & Pavement" }
    }),
    water: await prisma.department.upsert({
      where: { name: "WATER" },
      update: {},
      create: { name: "WATER", description: "Water & Drainage" }
    }),
    electricity: await prisma.department.upsert({
      where: { name: "ELECTRICITY" },
      update: {},
      create: { name: "ELECTRICITY", description: "Street Lighting & Power" }
    }),
    waste: await prisma.department.upsert({
      where: { name: "WASTE" },
      update: {},
      create: { name: "WASTE", description: "Waste Management" }
    }),
    parks: await prisma.department.upsert({
      where: { name: "PARKS" },
      update: {},
      create: { name: "PARKS", description: "Parks & Trees" }
    }),
    transport: await prisma.department.upsert({
      where: { name: "TRANSPORT" },
      update: {},
      create: { name: "TRANSPORT", description: "Traffic & Signals" }
    }),
    buildings: await prisma.department.upsert({
      where: { name: "BUILDINGS" },
      update: {},
      create: { name: "BUILDINGS", description: "Public Buildings" }
    }),
    environment: await prisma.department.upsert({
      where: { name: "ENVIRONMENT" },
      update: {},
      create: { name: "ENVIRONMENT", description: "Environment & Noise" }
    }),
    safety: await prisma.department.upsert({
      where: { name: "SAFETY" },
      update: {},
      create: { name: "SAFETY", description: "Public Safety" }
    }),
    drainage: await prisma.department.upsert({
      where: { name: "DRAINAGE" },
      update: {},
      create: { name: "DRAINAGE", description: "Drainage & Water Works" }
    }),
    other: await prisma.department.upsert({
      where: { name: "OTHER" },
      update: {},
      create: { name: "OTHER", description: "Other Issues" }
    })
  };

  // Hash passwords
  const citizenHash = await bcrypt.hash("citizen123", 12);
  const officerHash = await bcrypt.hash("officer123", 12);
  const adminHash = await bcrypt.hash("admin123", 12);

  await prisma.user.upsert({
    where: { email: "john@example.com" },
    update: {},
    create: {
      name: "John Citizen",
      email: "john@example.com",
      passwordHash: citizenHash,
      role: "CITIZEN",
    }
  });

  await prisma.user.upsert({
    where: { email: "kim@civic.gov" },
    update: {},
    create: {
      name: "Kim Officer",
      email: "kim@civic.gov",
      passwordHash: officerHash,
      role: "OFFICER",
      departmentId: departments.roads.id,
    }
  });

  await prisma.user.upsert({
    where: { email: "admin@civic.gov" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@civic.gov",
      passwordHash: adminHash,
      role: "ADMIN",
    }
  });

  console.log("Seed complete");
}

main().finally(() => prisma.$disconnect());
