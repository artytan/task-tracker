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

  // ── Seed HR Admin ────────────────────────────────────────────
  const hrEmail = process.env.HR_EMAIL?.trim().toLowerCase();
  const hrPassword = process.env.HR_PASSWORD;

  if (!hrEmail || !hrPassword) {
    throw new Error("HR_EMAIL and HR_PASSWORD must be set in .env");
  }

  const existingHr = await prisma.user.findUnique({
    where: { email: hrEmail },
  });

  if (!existingHr) {
    const la = await prisma.department.findUnique({ where: { code: "LA" } });
    if (!la) {
      throw new Error("Department 'LA' not found — seed departments first");
    }

    const passwordHash = await bcrypt.hash(hrPassword, 10);

    await prisma.user.create({
      data: {
        email: hrEmail,
        passwordHash,
        fullName: "Ministry HR",
        role: "ADMIN",
        departmentId: la.id,
      },
    });

    console.log("✅ HR Admin created");
    console.log(`📧 Email: ${hrEmail}`);
    console.log(`🔑 Password: ${hrPassword}`);
  } else {
    console.log("ℹ️ HR Admin already exists");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
