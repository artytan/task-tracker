import { prisma } from "@/lib/prisma";

export const departmentRepository = {
  findAll() {
    return prisma.department.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            users: true,
            placements: true,
          },
        },
      },
    });
  },
};
