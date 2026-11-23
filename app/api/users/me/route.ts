import { route } from "@/lib/api-handler";
import { UpdateCredentialsSchema } from "@/schemas/user.schema";
import { userService } from "@/server/modules/user";

export const PATCH = route(
  { schema: UpdateCredentialsSchema },
  ({ user, body }) => userService.updateCredentials(user.id, body),
);
