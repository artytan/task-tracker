import "server-only";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { userRepository } from "@/server/modules/user/user.repository";
import { passwordResetRepository } from "./password-reset.repository";
import { hashPassword } from "@/lib/password";
import { badRequest } from "@/lib/errors";
import type {
  RequestPasswordResetInput,
  ResetPasswordInput,
} from "@/schemas/auth.schema";

const TOKEN_TTL_MINUTES = 30;

function hashToken(raw: string) {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export const passwordResetService = {
  async requestReset(input: RequestPasswordResetInput) {
    const user = await userRepository.findByEmail(input.email);

    if (!user) {
      return { ok: true, found: false };
    }

    await passwordResetRepository.deleteByUserId(user.id);

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MINUTES * 60 * 1000);

    await passwordResetRepository.create({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    return {
      ok: true,
      found: true,
      devToken: rawToken,
      expiresAt: expiresAt.toISOString(),
      expiresInSeconds: TOKEN_TTL_MINUTES * 60,
    };
  },

  async verifyToken(rawToken: string) {
    const tokenHash = hashToken(rawToken);
    const record = await passwordResetRepository.findByTokenHash(tokenHash);

    if (!record) return { valid: false as const };
    if (record.expiresAt < new Date()) {
      await passwordResetRepository.deleteById(record.id);
      return { valid: false as const };
    }

    return {
      valid: true as const,
      expiresInSeconds: Math.max(
        0,
        Math.floor((record.expiresAt.getTime() - Date.now()) / 1000),
      ),
    };
  },

  async resetPassword(input: ResetPasswordInput) {
    const tokenHash = hashToken(input.token);
    const record = await passwordResetRepository.findByTokenHash(tokenHash);

    if (!record) throw badRequest("Reset token is invalid or has expired");
    if (record.expiresAt < new Date()) {
      await passwordResetRepository.deleteById(record.id);
      throw badRequest("Reset token is invalid or has expired");
    }

    const passwordHash = await hashPassword(input.password);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: record.userId },
        data: { passwordHash, tokenVersion: { increment: 1 } },
      });
      await tx.passwordResetToken.delete({ where: { id: record.id } });
    });

    return { ok: true };
  },
};
