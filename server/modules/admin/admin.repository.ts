import { prisma } from "@/lib/prisma";

export const adminRepository = {
  async getStats() {
    const [supervisors, attaches, activeTasks, placements] = await Promise.all([
      prisma.user.count({ where: { role: "SUPERVISOR" } }),
      prisma.user.count({ where: { role: "ATTACHE" } }),
      prisma.task.count({
        where: {
          status: { in: ["ASSIGNED", "IN_PROGRESS", "SUBMITTED", "RETURNED"] },
        },
      }),
      prisma.placement.count({ where: { status: "ACTIVE" } }),
    ]);
    return { supervisors, attaches, activeTasks, placements };
  },
};
