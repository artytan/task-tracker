import { route } from "@/lib/api-handler";
import { UpdateTaskStatusSchema } from "@/schemas/task.schema";
import { taskService } from "@/server/modules/task";

export const GET = route<undefined, { id: string }>({}, ({ user, params }) =>
  taskService.getTask(params.id, user.id, user.role),
);

export const PATCH = route<typeof UpdateTaskStatusSchema, { id: string }>(
  { access: ["ATTACHE"], schema: UpdateTaskStatusSchema },
  ({ user, params, body }) => taskService.updateStatus(params.id, user.id, body),
);
