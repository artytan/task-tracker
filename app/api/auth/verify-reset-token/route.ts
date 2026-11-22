import { NextRequest } from "next/server";
import { VerifyResetTokenSchema } from "@/schemas/auth.schema";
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

  const limited = rateLimit(`verify:${clientIp(req.headers)}`, {
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!limited.ok) {
    return createSecureErrorResponse(
      `Too many attempts. Try again in ${Math.ceil(limited.retryAfter / 60)} minute(s).`,
      429,
      req,
    );
  }

  const parsed = VerifyResetTokenSchema.safeParse(await req.json());
  if (!parsed.success) {
    return createSecureResponse(
      { errors: parsed.error.flatten() },
      { status: 400 },
      req,
    );
  }

  try {
    const result = await passwordResetService.verifyToken(parsed.data.token);
    return createSecureResponse(
      {
        ok: true,
        valid: result.valid,
        expiresInSeconds: result.expiresInSeconds,
      },
      { status: 200 },
      req,
    );
  } catch {
    return createSecureErrorResponse("Unable to verify token", 500, req);
  }
}
