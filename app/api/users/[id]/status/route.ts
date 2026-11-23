import { route } from "@/lib/api-handler";
import { UpdateUserStatusSchema } from "@/schemas/user.schema";
import { userService } from "@/server/modules/user";

export const PATCH = route<typeof UpdateUserStatusSchema, { id: string }>(
  { access: ["ADMIN"], schema: UpdateUserStatusSchema },
  ({ user, params, body }) =>
    userService.setActive(user.id, params.id, body.isActive),
);
