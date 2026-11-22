import { NextRequest } from "next/server";
import { RequestPasswordResetSchema } from "@/schemas/auth.schema";
import { passwordResetService } from "@/server/modules/auth";
import {
  validateSecurity,
  createSecureResponse,
  createSecureErrorResponse,
} from "@/lib/security";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const securityError = validateSecurity(req);
  if (securityError) return securityError;

  const limited = rateLimit(`forgot:${clientIp(req.headers)}`, {
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!limited.ok) {
    return createSecureErrorResponse(
      `Too many attempts. Try again in ${Math.ceil(limited.retryAfter / 60)} minute(s).`,
      429,
      req,
    );
  }

  const parsed = RequestPasswordResetSchema.safeParse(await req.json());
  if (!parsed.success) {
    return createSecureResponse(
      { errors: parsed.error.flatten() },
      { status: 400 },
      req,
    );
  }

  try {
    const result = await passwordResetService.requestReset(parsed.data);
    return createSecureResponse(result, { status: 200 }, req);
  } catch {
    return createSecureErrorResponse("Unable to process request", 500, req);
  }
}
