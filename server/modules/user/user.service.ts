import "server-only";
import { userRepository } from "./user.repository";
import { badRequest, conflict, notFound } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/password";
import type {
  RegisterSupervisorInput,
  UpdateCredentialsInput,
} from "@/schemas/user.schema";
import { UserResponseSchema, type UserResponse } from "@/schemas/user.schema";
import type { UserDTOInput, UpdateUserCredentialsData } from "@/types/db";

function toDTO(user: UserDTOInput): UserResponse {
  return UserResponseSchema.parse({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    departmentId: user.departmentId,
    createdAt: user.createdAt,
  });
}

export const userService = {
  async registerSupervisor(input: RegisterSupervisorInput) {
    const email = input.email.trim().toLowerCase();
    const existing = await userRepository.findByEmail(email);
    if (existing) throw conflict("Email already in use");

    const passwordHash = await hashPassword(input.password);
    const supervisor = await userRepository.create({
      email,
      passwordHash,
      fullName: input.fullName,
      role: "SUPERVISOR",
      departmentId: input.departmentId,
    });
    return toDTO(supervisor);
  },

  async getById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw notFound("User not found");
    return toDTO(user);
  },

  async updateCredentials(userId: string, input: UpdateCredentialsInput) {
    const user = await userRepository.findById(userId);
    if (!user) throw notFound("User not found");

    const patch: UpdateUserCredentialsData = {};

    if (input.fullName) patch.fullName = input.fullName;

    const newEmail = input.email?.trim().toLowerCase();
    if (newEmail && newEmail !== user.email.toLowerCase()) {
      const taken = await userRepository.findByEmail(newEmail);
      if (taken && taken.id !== user.id) throw conflict("Email already in use");
      patch.email = newEmail;
    }

    if (input.password) {
      const ok = await verifyPassword(
        input.currentPassword!,
        user.passwordHash,
      );
      if (!ok) throw badRequest("Current password is incorrect");
      patch.passwordHash = await hashPassword(input.password);
    }

    const updated = patch.passwordHash
      ? await userRepository.updateCredentialsAndRevokeSessions(userId, patch)
      : await userRepository.updateCredentials(userId, patch);
    return toDTO(updated);
  },

  async setActive(adminId: string, targetId: string, isActive: boolean) {
    if (adminId === targetId)
      throw badRequest("You can't change your own account status");
    const target = await userRepository.findById(targetId);
    if (!target) throw notFound("User not found");
    if (target.role === "ADMIN")
      throw badRequest("Admin accounts can't be deactivated here");
    const updated = await userRepository.setActive(targetId, isActive);
    return { id: updated.id, isActive: updated.isActive };
  },

  async listSupervisors() {
    const supervisors = await userRepository.findSupervisors();
    return supervisors.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      isActive: u.isActive,
      createdAt: u.createdAt,
      department: u.department
        ? { id: u.department.id, name: u.department.name, code: u.department.code }
        : null,
    }));
  },
};
