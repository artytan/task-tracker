import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { departmentService } from "@/server/modules/department";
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

  const departments = await departmentService.listAll();

  const data = departments.map((d) => ({
    id: d.id,
    name: d.name,
    code: d.code,
    userCount: d._count.users,
    placementCount: d._count.placements,
  }));

  return createSecureResponse(data, { status: 200 }, req);
}
