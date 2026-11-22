import { apiClient } from "@/lib/axios";
import type {
  RequestPasswordResetInput,
  ResetPasswordInput,
  VerifyResetTokenInput,
} from "@/schemas/auth.schema";
import type {
  RequestPasswordResetResponse,
  ResetPasswordResponse,
  VerifyResetTokenResponse,
} from "@/types/api";

export const authApi = {
  async requestPasswordReset(
    input: RequestPasswordResetInput,
  ): Promise<RequestPasswordResetResponse> {
    const { data } = await apiClient.post("/auth/forgot-password", input);
    return data;
  },

  async verifyResetToken(
    input: VerifyResetTokenInput,
  ): Promise<VerifyResetTokenResponse> {
    const { data } = await apiClient.post("/auth/verify-reset-token", input);
    return data;
  },

  async resetPassword(
    input: ResetPasswordInput,
  ): Promise<ResetPasswordResponse> {
    const { data } = await apiClient.post("/auth/reset-password", input);
    return data;
  },
};
