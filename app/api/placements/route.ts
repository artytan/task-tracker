import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { AssignAttacheSchema } from "@/schemas/placement.schema";
import { placementService } from "@/server/modules/placement";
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
    const all = await placementService.listAll();
    return createSecureResponse(all, { status: 200 }, req);
  }

  if (session.user.role === "SUPERVISOR") {
    const mine = await placementService.listForSupervisor(session.user.id);
    return createSecureResponse(mine, { status: 200 }, req);
  }

  return createSecureErrorResponse("Forbidden", 403, req);
}

export async function POST(req: NextRequest) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN")
    return createSecureErrorResponse("Forbidden", 403, req);

  const parsed = AssignAttacheSchema.safeParse(await req.json());
  if (!parsed.success)
    return createSecureResponse(
      { errors: parsed.error.flatten() },
      { status: 400 },
      req,
    );

  try {
    const result = await placementService.assignAttache(parsed.data);
    return createSecureResponse(result, { status: 201 }, req);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "EMAIL_IN_USE")
      return createSecureErrorResponse("Email already in use", 409, req);
    if (msg === "INVALID_SUPERVISOR")
      return createSecureErrorResponse("Supervisor not found", 400, req);
    return createSecureErrorResponse("Internal error", 500, req);
  }
}
