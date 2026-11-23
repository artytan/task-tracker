import { route } from "@/lib/api-handler";
import { ResetPasswordSchema } from "@/schemas/auth.schema";
import { passwordResetService } from "@/server/modules/auth";

export const POST = route(
  {
    access: "public",
    schema: ResetPasswordSchema,
    limit: { name: "reset", limit: 5, windowMs: 15 * 60 * 1000 },
  },
  ({ body }) => passwordResetService.resetPassword(body),
);
