import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "@/client/api/auth";
import type {
  RequestPasswordResetInput,
  ResetPasswordInput,
  VerifyResetTokenInput,
} from "@/schemas/auth.schema";
import { ApiError } from "@/lib/axios";

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (input: RequestPasswordResetInput) =>
      authApi.requestPasswordReset(input),
    onError: (err: unknown) => {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not generate reset token",
      );
    },
  });
}

export function useVerifyResetToken() {
  return useMutation({
    mutationFn: (input: VerifyResetTokenInput) =>
      authApi.verifyResetToken(input),
    onError: () => {
      toast.error("Could not verify the token. Try again.");
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => authApi.resetPassword(input),
    onSuccess: () => {
      toast.success("Password updated. Please sign in.");
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not reset password",
      );
    },
  });
}
