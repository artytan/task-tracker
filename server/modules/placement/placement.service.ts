import "server-only";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { placementRepository } from "./placement.repository";
import type { AssignAttacheInput } from "@/schemas/placement.schema";

export const placementService = {
  async assignAttache(input: AssignAttacheInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (existing) throw new Error("EMAIL_IN_USE");

    const supervisor = await prisma.user.findUnique({
      where: { id: input.supervisorId },
    });
    if (!supervisor || supervisor.role !== "SUPERVISOR" || !supervisor.isActive) {
      throw new Error("INVALID_SUPERVISOR");
    }

    const passwordHash = await hashPassword(input.password);

    return prisma.$transaction(async (tx) => {
      const attache = await tx.user.create({
        data: {
          email: input.email,
          passwordHash,
          fullName: input.fullName,
          role: "ATTACHE",
          departmentId: input.departmentId,
        },
      });

      const placement = await tx.placement.create({
        data: {
          attacheId: attache.id,
          supervisorId: input.supervisorId,
          departmentId: input.departmentId,
          startDate: new Date(input.startDate),
          endDate: new Date(input.endDate),
          status: "ACTIVE",
        },
      });

      return { attache, placement };
    });
  },

  async listForSupervisor(supervisorId: string) {
    const placements =
      await placementRepository.findActiveBySupervisor(supervisorId);
    return placements.map((p) => ({
      placementId: p.id,
      status: p.status,
      startDate: p.startDate,
      endDate: p.endDate,
      attache: p.attache,
      supervisor: p.supervisor,
      department: p.department,
    }));
  },

  async listAll() {
    const placements = await placementRepository.findAll();
    return placements.map((p) => ({
      placementId: p.id,
      status: p.status,
      startDate: p.startDate,
      endDate: p.endDate,
      attache: p.attache,
      supervisor: p.supervisor,
      department: p.department,
    }));
  },

  async updateStatus(
    userId: string,
    role: "ADMIN" | "SUPERVISOR" | "ATTACHE",
    placementId: string,
    status: "ACTIVE" | "COMPLETED" | "TERMINATED",
  ) {
    const placement = await placementRepository.findById(placementId);
    if (!placement) throw new Error("PLACEMENT_NOT_FOUND");

    if (role !== "ADMIN" && placement.supervisorId !== userId) {
      throw new Error("FORBIDDEN");
    }

    return placementRepository.updateStatus(placementId, status);
  },
};
