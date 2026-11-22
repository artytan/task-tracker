import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { adminService } from "@/server/modules/admin";
import {
  validateSecurity,
  createSecureResponse,
  createSecureErrorResponse,
} from "@/lib/security";

export async function GET(req: NextRequest) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return createSecureErrorResponse("Forbidden", 403, req);
  }

  const stats = await adminService.getStats();
  return createSecureResponse(stats, { status: 200 }, req);
}
