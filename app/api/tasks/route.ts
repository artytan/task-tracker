import { route } from "@/lib/api-handler";
import { CreateTaskSchema } from "@/schemas/task.schema";
import { taskService } from "@/server/modules/task";

export const GET = route({}, ({ user }) =>
  user.role === "ADMIN"
    ? taskService.listAllTasks()
    : taskService.listTasks(user.id, user.role),
);

export const POST = route(
  { access: ["SUPERVISOR"], schema: CreateTaskSchema, status: 201 },
  ({ user, body }) => taskService.createTask(user.id, body),
);
