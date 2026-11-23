import { route } from "@/lib/api-handler";
import { RegisterSupervisorSchema } from "@/schemas/user.schema";
import { userService } from "@/server/modules/user";

export const GET = route({ access: ["ADMIN"] }, () =>
  userService.listSupervisors(),
);

export const POST = route(
  { access: ["ADMIN"], schema: RegisterSupervisorSchema, status: 201 },
  ({ body }) => userService.registerSupervisor(body),
);
