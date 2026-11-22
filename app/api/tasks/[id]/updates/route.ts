import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { CreateTaskUpdateSchema } from "@/schemas/task-update.schema";
import { taskService } from "@/server/modules/task";
import {
  validateSecurity,
  createSecureResponse,
  createSecureErrorResponse,
} from "@/lib/security";

export async function POST(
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

  const parsed = CreateTaskUpdateSchema.safeParse(await req.json());
  if (!parsed.success)
    return createSecureResponse(
      { errors: parsed.error.flatten() },
      { status: 400 },
      req,
    );

  const { id } = await params;
  try {
    const update = await taskService.addProgressUpdate(
      id,
      session.user.id,
      parsed.data,
    );
    return createSecureResponse(update, { status: 201 }, req);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "FORBIDDEN")
      return createSecureErrorResponse("Forbidden", 403, req);
    if (msg === "TASK_NOT_FOUND")
      return createSecureErrorResponse("Not found", 404, req);
    if (msg === "TASK_NOT_IN_PROGRESS")
      return createSecureErrorResponse(
        "Progress can only be logged while the task is in progress",
        400,
        req,
      );
    return createSecureErrorResponse("Internal error", 500, req);
  }
}
