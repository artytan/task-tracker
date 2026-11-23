import { route } from "@/lib/api-handler";
import { RequestPasswordResetSchema } from "@/schemas/auth.schema";
import { passwordResetService } from "@/server/modules/auth";

export const POST = route(
  {
    access: "public",
    schema: RequestPasswordResetSchema,
    limit: { name: "forgot", limit: 5, windowMs: 15 * 60 * 1000 },
  },
  ({ body }) => passwordResetService.requestReset(body),
);
