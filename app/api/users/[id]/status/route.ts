import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { UpdateUserStatusSchema } from "@/schemas/user.schema";
import { userService } from "@/server/modules/user";
import {
  validateSecurity,
  createSecureResponse,
  createSecureErrorResponse,
} from "@/lib/security";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN")
    return createSecureErrorResponse("Forbidden", 403, req);

  const parsed = UpdateUserStatusSchema.safeParse(await req.json());
  if (!parsed.success)
    return createSecureResponse(
      { errors: parsed.error.flatten() },
      { status: 400 },
      req,
    );

  const { id } = await params;
  try {
    const result = await userService.setActive(
      session.user.id,
      id,
      parsed.data.isActive,
    );
    return createSecureResponse(result, { status: 200 }, req);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "USER_NOT_FOUND")
      return createSecureErrorResponse("User not found", 404, req);
    if (msg === "CANNOT_MODIFY_SELF")
      return createSecureErrorResponse(
        "You can't change your own account status",
        400,
        req,
      );
    if (msg === "CANNOT_MODIFY_ADMIN")
      return createSecureErrorResponse(
        "Admin accounts can't be deactivated here",
        400,
        req,
      );
    return createSecureErrorResponse("Internal error", 500, req);
  }
}
