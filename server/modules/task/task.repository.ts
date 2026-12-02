import { prisma } from "@/lib/prisma";
import { attachmentSelect } from "@/server/modules/attachment/attachment.repository";
import type {
  CreateTaskData,
  CreateTaskUpdateData,
  CreateTaskReviewData,
} from "@/types/db";

type TaskStatusValue =
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "RETURNED"
  | "COMPLETED";

export const taskRepository = {
  create(data: CreateTaskData) {
    return prisma.task.create({ data });
  },

  findById(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        supervisor: { select: { id: true, fullName: true } },
        attache: { select: { id: true, fullName: true } },
        updates: { orderBy: { createdAt: "desc" } },
        reviews: { orderBy: { createdAt: "desc" } },
        attachments: { select: attachmentSelect, orderBy: { createdAt: "desc" } },
      },
    });
  },

  listBySupervisor(supervisorId: string) {
    return prisma.task.findMany({
      where: { supervisorId },
      include: { attache: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  listAll() {
    return prisma.task.findMany({
      include: {
        attache: { select: { fullName: true } },
        supervisor: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  listByAttache(attacheId: string) {
    return prisma.task.findMany({
      where: { attacheId },
      include: { supervisor: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  findActivePlacement(supervisorId: string, attacheId: string) {
    return prisma.placement.findFirst({
      where: { supervisorId, attacheId, status: "ACTIVE" },
    });
  },

  updateStatus(
    id: string,
    status: "ASSIGNED" | "IN_PROGRESS" | "SUBMITTED" | "RETURNED" | "COMPLETED",
  ) {
    return prisma.task.update({ where: { id }, data: { status } });
  },

  async transition(id: string, from: TaskStatusValue[], to: TaskStatusValue) {
    const { count } = await prisma.task.updateMany({
      where: { id, status: { in: from } },
      data: { status: to },
    });
    return count === 1;
  },

  review(data: CreateTaskReviewData) {
    return prisma.$transaction(async (tx) => {
      const { count } = await tx.task.updateMany({
        where: { id: data.taskId, status: "SUBMITTED" },
        data: { status: data.decision === "APPROVED" ? "COMPLETED" : "RETURNED" },
      });
      if (count !== 1) return null;
      await tx.taskReview.create({ data });
      return tx.task.findUnique({ where: { id: data.taskId } });
    });
  },

  addUpdate(data: CreateTaskUpdateData) {
    return prisma.taskUpdate.create({ data });
  },

  addReview(data: CreateTaskReviewData) {
    return prisma.taskReview.create({ data });
  },
};
