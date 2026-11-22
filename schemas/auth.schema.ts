import { z } from "zod";

export const RoleEnum = z.enum(["ADMIN", "SUPERVISOR", "ATTACHE"]);

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const RequestPasswordResetSchema = z.object({
  email: z.string().email("Invalid email address"),
});
export type RequestPasswordResetInput = z.infer<
  typeof RequestPasswordResetSchema
>;

export const VerifyResetTokenSchema = z.object({
  token: z.string().min(1, "Token is required"),
});
export type VerifyResetTokenInput = z.infer<typeof VerifyResetTokenSchema>;

export const ResetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
