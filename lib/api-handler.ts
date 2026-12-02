import "server-only";
import type { NextRequest } from "next/server";
import type { z } from "zod";
import { auth } from "@/auth";
import { AppError } from "@/lib/errors";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  createSecureErrorResponse,
  createSecureResponse,
  validateSecurity,
} from "@/lib/security";
import type { AppRole } from "@/types/ui";

type SessionUser = { id: string; role: AppRole; departmentId: string | null };

type Options<S extends z.ZodType | undefined> = {
  /** "public" = no session needed; array = only these roles; omitted = any signed-in user. */
  access?: "public" | AppRole[];
  schema?: S;
  /** Parse the body as multipart form data instead of JSON. */
  form?: boolean;
  status?: number;
  /** Per-IP rate limit, keyed by `name`. */
  limit?: { name: string; limit: number; windowMs: number };
};

type Ctx<S extends z.ZodType | undefined, P> = {
  req: NextRequest;
  user: SessionUser;
  params: P;
  body: S extends z.ZodType ? z.infer<S> : undefined;
};

/**
 * Wraps a route handler with origin/CSRF checks, authentication, role
 * authorisation, body validation and uniform error mapping, so individual
 * routes only contain business wiring.
 */
export function route<
  S extends z.ZodType | undefined = undefined,
  P = Record<string, never>,
>(
  options: Options<S>,
  handler: (ctx: Ctx<S, P>) => Promise<unknown>,
) {
  return async (
    req: NextRequest,
    segment?: { params: Promise<P> },
  ): Promise<Response> => {
    const securityError = validateSecurity(req);
    if (securityError) return securityError;

    try {
      if (options.limit) {
        const { name, limit, windowMs } = options.limit;
        const r = rateLimit(`${name}:${clientIp(req.headers)}`, {
          limit,
          windowMs,
        });
        if (!r.ok) {
          throw new AppError(
            429,
            `Too many attempts. Try again in ${Math.ceil(r.retryAfter / 60)} minute(s).`,
          );
        }
      }

      let user = null as SessionUser | null;
      if (options.access !== "public") {
        const session = await auth();
        if (!session?.user) throw new AppError(401, "Unauthenticated");
        user = session.user;
        if (options.access && !options.access.includes(user.role)) {
          throw new AppError(403, "Forbidden");
        }
      }

      let body: unknown;
      if (options.schema) {
        let raw: unknown;
        try {
          raw = options.form
            ? Object.fromEntries(await req.formData())
            : await req.json();
        } catch {
          throw new AppError(400, options.form ? "Invalid form data" : "Invalid JSON body");
        }
        const parsed = options.schema.safeParse(raw);
        if (!parsed.success) {
          return createSecureResponse(
            { errors: parsed.error.flatten() },
            { status: 400 },
            req,
          );
        }
        body = parsed.data;
      }

      const params = (segment ? await segment.params : {}) as P;
      const data = await handler({
        req,
        user: user as SessionUser,
        params,
        body: body as Ctx<S, P>["body"],
      });
      if (data instanceof Response) return data; // e.g. file downloads
      return createSecureResponse(
        data,
        { status: options.status ?? 200 },
        req,
      );
    } catch (e) {
      return mapError(e, req);
    }
  };
}

function mapError(e: unknown, req: NextRequest) {
  if (e instanceof AppError) {
    return createSecureErrorResponse(e.message, e.status, req);
  }
  const code = (e as { code?: string } | null)?.code;
  if (code === "P2002")
    return createSecureErrorResponse("Already exists", 409, req);
  if (code === "P2003")
    return createSecureErrorResponse("Invalid reference", 400, req);
  console.error("[api] unhandled error:", e);
  return createSecureErrorResponse("Internal error", 500, req);
}
