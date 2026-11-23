import { route } from "@/lib/api-handler";
import { ReviewTaskSchema } from "@/schemas/task.schema";
import { taskService } from "@/server/modules/task";

export const POST = route<typeof ReviewTaskSchema, { id: string }>(
  { access: ["SUPERVISOR"], schema: ReviewTaskSchema },
  ({ user, params, body }) => taskService.reviewTask(params.id, user.id, body),
);
