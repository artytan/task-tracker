import { prisma } from "@/lib/prisma";

export const analyticsRepository = {
  // ---- org / supervisor scope ------------------------------------------
  activePlacements(supervisorId?: string) {
    return prisma.placement.findMany({
      where: { status: "ACTIVE", attache: { isActive: true }, ...(supervisorId && { supervisorId }) },
      select: {
        attacheId: true,
        startDate: true,
        endDate: true,
        attache: { select: { fullName: true } },
        supervisor: { select: { id: true, fullName: true } },
        department: { select: { id: true, name: true, code: true } },
      },
    });
  },

  allPlacements(supervisorId?: string) {
    return prisma.placement.findMany({
      where: supervisorId ? { supervisorId } : {},
      select: { status: true, startDate: true },
    });
  },

  tasks(supervisorId?: string) {
    return prisma.task.findMany({
      where: supervisorId ? { supervisorId } : {},
      select: {
        id: true,
        title: true,
        attacheId: true,
        supervisorId: true,
        status: true,
        priority: true,
        dueDate: true,
        createdAt: true,
        updatedAt: true,
        attache: { select: { fullName: true } },
        supervisor: { select: { fullName: true } },
      },
    });
  },

  reviews(supervisorId?: string) {
    return prisma.taskReview.findMany({
      where: supervisorId ? { supervisorId } : {},
      select: { decision: true, createdAt: true, supervisorId: true },
    });
  },

  latestUpdates(attacheIds: string[]) {
    return prisma.taskUpdate.groupBy({
      by: ["attacheId"],
      where: { attacheId: { in: attacheIds } },
      _max: { createdAt: true },
    });
  },

  updatesSince(since: Date, supervisorId?: string) {
    return prisma.taskUpdate.findMany({
      where: { createdAt: { gte: since }, ...(supervisorId && { task: { supervisorId } }) },
      select: { createdAt: true },
    });
  },

  // ---- single attaché ----------------------------------------------------
  placementOfAttache(attacheId: string) {
    return prisma.placement.findFirst({
      where: { attacheId },
      orderBy: [{ status: "asc" }, { startDate: "desc" }],
      select: {
        startDate: true,
        endDate: true,
        status: true,
        supervisor: { select: { fullName: true } },
        department: { select: { name: true } },
      },
    });
  },

  tasksOfAttache(attacheId: string) {
    return prisma.task.findMany({
      where: { attacheId },
      select: { id: true, title: true, status: true, dueDate: true, createdAt: true },
    });
  },

  reviewsOfAttache(attacheId: string) {
    return prisma.taskReview.findMany({
      where: { task: { attacheId } },
      orderBy: { createdAt: "desc" },
      select: {
        taskId: true,
        decision: true,
        feedback: true,
        createdAt: true,
        task: { select: { title: true } },
      },
    });
  },

  updatesOfAttacheSince(attacheId: string, since: Date) {
    return prisma.taskUpdate.findMany({
      where: { attacheId, createdAt: { gte: since } },
      select: { createdAt: true },
    });
  },
};
