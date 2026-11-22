import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { RegisterSupervisorSchema } from "@/schemas/user.schema";
import { userService } from "@/server/modules/user";
import {
  validateSecurity,
  createSecureResponse,
  createSecureErrorResponse,
} from "@/lib/security";

export async function GET(req: NextRequest) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN")
    return createSecureErrorResponse("Forbidden", 403, req);

  const supervisors = await userService.listSupervisors();
  return createSecureResponse(supervisors, { status: 200 }, req);
}

export async function POST(req: NextRequest) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN")
    return createSecureErrorResponse("Forbidden", 403, req);

  const parsed = RegisterSupervisorSchema.safeParse(await req.json());
  if (!parsed.success)
    return createSecureResponse(
      { errors: parsed.error.flatten() },
      { status: 400 },
      req,
    );

  try {
    const supervisor = await userService.registerSupervisor(parsed.data);
    return createSecureResponse(supervisor, { status: 201 }, req);
  } catch (e) {
    if (e instanceof Error && e.message === "EMAIL_IN_USE")
      return createSecureErrorResponse("Email already in use", 409, req);
    return createSecureErrorResponse("Internal error", 500, req);
  }
}
