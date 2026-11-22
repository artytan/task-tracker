import { z } from "zod";

export const RegisterSupervisorSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8),
  departmentId: z.string().cuid(),
});
export type RegisterSupervisorInput = z.infer<typeof RegisterSupervisorSchema>;

export const UpdateUserStatusSchema = z.object({ isActive: z.boolean() });
export type UpdateUserStatusInput = z.infer<typeof UpdateUserStatusSchema>;

export const UpdateCredentialsSchema = z
  .object({
    fullName: z.string().min(2).max(100).optional(),
    email: z.string().email().optional(),
    password: z.string().min(8).optional(),
    currentPassword: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.password && !data.currentPassword) return false;
      return true;
    },
    {
      message: "Current password is required to set a new password",
      path: ["currentPassword"],
    },
  );
export type UpdateCredentialsInput = z.infer<typeof UpdateCredentialsSchema>;

export const UserResponseSchema = z.object({
  id: z.string(),
  email: z.string(),
  fullName: z.string(),
  role: z.enum(["ADMIN", "SUPERVISOR", "ATTACHE"]),
  departmentId: z.string().nullable(),
  createdAt: z.date(),
});
export type UserResponse = z.infer<typeof UserResponseSchema>;
