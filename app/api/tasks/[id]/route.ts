import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { UpdateTaskStatusSchema } from "@/schemas/task.schema";
import { taskService } from "@/server/modules/task";
import {
  validateSecurity,
  createSecureResponse,
  createSecureErrorResponse,
} from "@/lib/security";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user)
    return createSecureErrorResponse("Unauthenticated", 401, req);

  const { id } = await params;
  try {
    const task = await taskService.getTask(id, session.user.id, session.user.role);
    return createSecureResponse(task, { status: 200 }, req);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "FORBIDDEN")
      return createSecureErrorResponse("Forbidden", 403, req);
    if (msg === "TASK_NOT_FOUND")
      return createSecureErrorResponse("Not found", 404, req);
    return createSecureErrorResponse("Internal error", 500, req);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user)
    return createSecureErrorResponse("Unauthenticated", 401, req);
  if (session.user.role !== "ATTACHE")
    return createSecureErrorResponse("Forbidden", 403, req);

  const parsed = UpdateTaskStatusSchema.safeParse(await req.json());
  if (!parsed.success)
    return createSecureResponse(
      { errors: parsed.error.flatten() },
      { status: 400 },
      req,
    );

  const { id } = await params;
  try {
    const updated = await taskService.updateStatus(
      id,
      session.user.id,
      parsed.data,
    );
    return createSecureResponse(updated, { status: 200 }, req);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "FORBIDDEN")
      return createSecureErrorResponse("Forbidden", 403, req);
    if (msg.startsWith("INVALID_STATUS_TRANSITION"))
      return createSecureErrorResponse(msg.split(":")[1].trim(), 400, req);
    return createSecureErrorResponse("Internal error", 500, req);
  }
}
