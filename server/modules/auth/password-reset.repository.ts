import { prisma } from "@/lib/prisma";
import type { CreatePasswordResetTokenData } from "@/types/db";

export const passwordResetRepository = {
  create(data: CreatePasswordResetTokenData) {
    return prisma.passwordResetToken.create({ data });
  },

  findByTokenHash(tokenHash: string) {
    return prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
  },

  deleteByUserId(userId: string) {
    return prisma.passwordResetToken.deleteMany({ where: { userId } });
  },

  deleteById(id: string) {
    return prisma.passwordResetToken.delete({ where: { id } });
  },
};
