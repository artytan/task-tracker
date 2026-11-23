import { prisma } from "@/lib/prisma";
import type { CreateUserData, UpdateUserCredentialsData } from "@/types/db";

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findFirst({
      where: { email: { equals: email.trim(), mode: "insensitive" } },
    });
  },
  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { department: true },
    });
  },
  create(data: CreateUserData) {
    return prisma.user.create({ data });
  },
  updateCredentials(id: string, data: UpdateUserCredentialsData) {
    return prisma.user.update({ where: { id }, data });
  },
  updateCredentialsAndRevokeSessions(
    id: string,
    data: UpdateUserCredentialsData,
  ) {
    return prisma.user.update({
      where: { id },
      data: { ...data, tokenVersion: { increment: 1 } },
    });
  },
  setActive(id: string, isActive: boolean) {
    return prisma.user.update({ where: { id }, data: { isActive } });
  },
  findSupervisors() {
    return prisma.user.findMany({
      where: { role: "SUPERVISOR" },
      include: { department: true },
      orderBy: { fullName: "asc" },
    });
  },
};
