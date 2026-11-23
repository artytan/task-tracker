import { route } from "@/lib/api-handler";
import { CreateTaskUpdateSchema } from "@/schemas/task-update.schema";
import { taskService } from "@/server/modules/task";

export const POST = route<typeof CreateTaskUpdateSchema, { id: string }>(
  { access: ["ATTACHE"], schema: CreateTaskUpdateSchema, status: 201 },
  ({ user, params, body }) =>
    taskService.addProgressUpdate(params.id, user.id, body),
);
