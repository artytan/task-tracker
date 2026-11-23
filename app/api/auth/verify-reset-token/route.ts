import { route } from "@/lib/api-handler";
import { VerifyResetTokenSchema } from "@/schemas/auth.schema";
import { passwordResetService } from "@/server/modules/auth";

export const POST = route(
  {
    access: "public",
    schema: VerifyResetTokenSchema,
    limit: { name: "verify", limit: 10, windowMs: 15 * 60 * 1000 },
  },
  async ({ body }) => {
    const result = await passwordResetService.verifyToken(body.token);
    return {
      ok: true,
      valid: result.valid,
      expiresInSeconds: result.valid ? result.expiresInSeconds : undefined,
    };
  },
);
