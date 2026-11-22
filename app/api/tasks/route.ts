import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { CreateTaskSchema } from "@/schemas/task.schema";
import { taskService } from "@/server/modules/task";
import {
  validateSecurity,
  createSecureResponse,
  createSecureErrorResponse,
} from "@/lib/security";

export async function GET(req: NextRequest) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user)
    return createSecureErrorResponse("Unauthenticated", 401, req);

  if (session.user.role === "ADMIN") {
    const all = await taskService.listAllTasks();
    return createSecureResponse(all, { status: 200 }, req);
  }

  const tasks = await taskService.listTasks(session.user.id, session.user.role);
  return createSecureResponse(tasks, { status: 200 }, req);
}

export async function POST(req: NextRequest) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user || session.user.role !== "SUPERVISOR")
    return createSecureErrorResponse("Forbidden", 403, req);

  const parsed = CreateTaskSchema.safeParse(await req.json());
  if (!parsed.success)
    return createSecureResponse(
      { errors: parsed.error.flatten() },
      { status: 400 },
      req,
    );

  try {
    const task = await taskService.createTask(session.user.id, parsed.data);
    return createSecureResponse(task, { status: 201 }, req);
  } catch (e) {
    if (e instanceof Error && e.message === "NO_ACTIVE_PLACEMENT")
      return createSecureErrorResponse(
        "Attaché has no active placement with you",
        400,
        req,
      );
    return createSecureErrorResponse("Internal error", 500, req);
  }
}
