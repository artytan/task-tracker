import "server-only";
import { userRepository } from "./user.repository";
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
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw new Error("EMAIL_IN_USE");

    const passwordHash = await hashPassword(input.password);
    const supervisor = await userRepository.create({
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      role: "SUPERVISOR",
      departmentId: input.departmentId,
    });
    return toDTO(supervisor);
  },

  async getById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new Error("USER_NOT_FOUND");
    return toDTO(user);
  },

  async updateCredentials(userId: string, input: UpdateCredentialsInput) {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("USER_NOT_FOUND");

    const patch: UpdateUserCredentialsData = {};

    if (input.fullName) patch.fullName = input.fullName;

    if (input.email && input.email !== user.email) {
      const taken = await userRepository.findByEmail(input.email);
      if (taken) throw new Error("EMAIL_IN_USE");
      patch.email = input.email;
    }

    if (input.password) {
      const ok = await verifyPassword(
        input.currentPassword!,
        user.passwordHash,
      );
      if (!ok) throw new Error("INVALID_CURRENT_PASSWORD");
      patch.passwordHash = await hashPassword(input.password);
    }

    const updated = await userRepository.updateCredentials(userId, patch);
    return toDTO(updated);
  },

  async setActive(adminId: string, targetId: string, isActive: boolean) {
    if (adminId === targetId) throw new Error("CANNOT_MODIFY_SELF");
    const target = await userRepository.findById(targetId);
    if (!target) throw new Error("USER_NOT_FOUND");
    if (target.role === "ADMIN") throw new Error("CANNOT_MODIFY_ADMIN");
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
