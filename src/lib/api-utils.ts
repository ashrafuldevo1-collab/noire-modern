import { NextResponse } from "next/server";
import { ZodSchema } from "zod";
import { getAdminSession, assertSameOrigin, logActivity, AdminSessionPayload } from "@/lib/auth";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

// Re-export for route handlers
export { assertSameOrigin };

export function jsonError(message: string, status: number = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function jsonOk(data: unknown, status: number = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Parse & validate a JSON body with a zod schema.
 */
export async function parseBody<T>(
  req: Request,
  schema: ZodSchema<T>
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { ok: false, response: jsonError("Invalid JSON body", 400) };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => ({
      path: i.path.join("."),
      message: i.message,
    }));
    return {
      ok: false,
      response: jsonError("Validation failed", 422, { issues }),
    };
  }
  return { ok: true, data: parsed.data };
}

/**
 * Guard for admin mutating endpoints: session + same-origin CSRF check.
 */
export async function requireAdmin(
  req: Request
): Promise<{ ok: true; session: AdminSessionPayload } | { ok: false; response: NextResponse }> {
  const sameOrigin = await assertSameOrigin();
  if (!sameOrigin) {
    return { ok: false, response: jsonError("Cross-origin request rejected", 403) };
  }
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, response: jsonError("Unauthorized — admin authentication required", 401) };
  }
  return { ok: true, session };
}

/**
 * Rate limit helper for route handlers.
 */
export function enforceRateLimit(
  req: Request,
  bucket: string,
  limit: number,
  windowMs: number
): NextResponse | null {
  const ip = getClientIp(req.headers);
  const result = rateLimit(`${bucket}:${ip}`, limit, windowMs);
  if (!result.allowed) {
    return jsonError("Too many requests. Please try again later.", 429, {
      retryAfter: result.retryAfterSec,
    });
  }
  return null;
}

// ---------- Shared admin logging helper ----------
export async function adminLog(
  session: AdminSessionPayload,
  action: string,
  details?: string
) {
  await logActivity(session, action, details);
}

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 20) {
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || String(defaultLimit), 10) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit, take: limit };
}
