import { prisma } from "@/lib/prisma";
import type { CreateTaskAttachmentData } from "@/types/db";

export const attachmentRepository = {
  create(data: CreateTaskAttachmentData) {
    return prisma.taskAttachment.create({ data, select: attachmentSelect });
  },

  findById(id: string) {
    return prisma.taskAttachment.findUnique({
      where: { id },
      include: { task: { select: { attacheId: true, supervisorId: true, status: true } } },
    });
  },

  delete(id: string) {
    return prisma.taskAttachment.delete({ where: { id } });
  },
};

export const attachmentSelect = {
  id: true,
  fileName: true,
  mimeType: true,
  size: true,
  createdAt: true,
  uploadedBy: { select: { id: true, fullName: true, role: true } },
} as const;
