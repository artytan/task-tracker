import "server-only";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { badRequest, conflict, forbidden, notFound } from "@/lib/errors";
import { placementRepository } from "./placement.repository";
import type { AssignAttacheInput } from "@/schemas/placement.schema";

type Status = "ACTIVE" | "COMPLETED" | "TERMINATED";

function toListItem(
  p: Awaited<ReturnType<typeof placementRepository.findAll>>[number],
) {
  return {
    placementId: p.id,
    status: p.status,
    startDate: p.startDate,
    endDate: p.endDate,
    attache: p.attache,
    supervisor: p.supervisor,
    department: p.department,
  };
}

export const placementService = {
  async assignAttache(input: AssignAttacheInput) {
    const email = input.email.trim().toLowerCase();

    const existing = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });
    if (existing) throw conflict("Email already in use");

    const supervisor = await prisma.user.findUnique({
      where: { id: input.supervisorId },
    });
    if (!supervisor || supervisor.role !== "SUPERVISOR" || !supervisor.isActive) {
      throw badRequest("Supervisor not found");
    }

    const department = await prisma.department.findUnique({
      where: { id: input.departmentId },
    });
    if (!department) throw badRequest("Department not found");

    const passwordHash = await hashPassword(input.password);

    // Unique-constraint races surface as P2002 and are mapped to 409.
    return prisma.$transaction(async (tx) => {
      const attache = await tx.user.create({
        data: {
          email,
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

      return {
        attache: {
          id: attache.id,
          email: attache.email,
          fullName: attache.fullName,
        },
        placement,
      };
    });
  },

  async listForSupervisor(supervisorId: string) {
    const placements =
      await placementRepository.findActiveBySupervisor(supervisorId);
    return placements.map(toListItem);
  },

  async listAll() {
    const placements = await placementRepository.findAll();
    return placements.map(toListItem);
  },

  async updateStatus(
    userId: string,
    role: "ADMIN" | "SUPERVISOR" | "ATTACHE",
    placementId: string,
    status: Status,
  ) {
    const placement = await placementRepository.findById(placementId);
    if (!placement) throw notFound("Placement not found");

    if (role !== "ADMIN" && placement.supervisorId !== userId) {
      throw forbidden();
    }

    if (placement.status !== "ACTIVE") {
      throw badRequest(`Placement is already ${placement.status.toLowerCase()}`);
    }
    if (status === "ACTIVE") throw badRequest("Placement is already active");

    return prisma.$transaction(async (tx) => {
      const updated = await tx.placement.update({
        where: { id: placementId },
        data: { status },
      });

      const stillActive = await tx.placement.count({
        where: { attacheId: placement.attacheId, status: "ACTIVE" },
      });
      if (stillActive === 0) {
        await tx.user.update({
          where: { id: placement.attacheId },
          data: { isActive: false },
        });
      }
      return updated;
    });
  },
};
