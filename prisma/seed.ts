import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const departments = [
    { name: "Land Administration", code: "LA" },
    { name: "Land Adjudication and Settlement", code: "LAS" },
    { name: "Physical Planning", code: "PP" },
    { name: "Surveys and Mapping", code: "SM" },
    { name: "Land Valuation", code: "LV" },
    { name: "Land Registration", code: "LR" },
    { name: "National Lands Information Management System", code: "NLIMS" },
  ];

  for (const dept of departments) {
    await prisma.department.upsert({
      where: { code: dept.code },
      update: {},
      create: dept,
    });
  }

  const hrEmail = "hr@lands.go.ke";
  const existingHr = await prisma.user.findUnique({
    where: { email: hrEmail },
  });

  if (!existingHr) {
    const passwordHash = await bcrypt.hash("Password123!", 10);
    const la = await prisma.department.findUnique({ where: { code: "LA" } });
    await prisma.user.create({
      data: {
        email: hrEmail,
        passwordHash,
        fullName: "Ministry HR",
        role: "ADMIN",
        departmentId: la?.id,
      },
    });
  }

  console.log("✅ Seed complete");
  console.log("HR login → hr@lands.go.ke / Password123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
