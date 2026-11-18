import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  createSessionToken,
  setSessionCookie,
  verifyPassword,
  logActivity,
} from "@/lib/auth";
import { parseBody, jsonError, jsonOk, enforceRateLimit, assertSameOrigin } from "@/lib/api-utils";
import { loginSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  const rl = enforceRateLimit(req, "admin-login", 5, 5 * 60_000);
  if (rl) return rl;

  const sameOrigin = await assertSameOrigin();
  if (!sameOrigin) return jsonError("Cross-origin request rejected", 403);

  const parsed = await parseBody(req, loginSchema);
  if (!parsed.ok) return parsed.response;

  const { email, password } = parsed.data;

  const admin = await db.adminUser.findUnique({ where: { email: email.toLowerCase() } });
  if (!admin || !admin.isActive) {
    return jsonError("Invalid email or password", 401);
  }

  const valid = await verifyPassword(password, admin.passwordHash);
  if (!valid) {
    await logActivity(
      { sub: admin.id, email: admin.email, name: admin.name, role: admin.role },
      "LOGIN_FAILED",
      `Failed login attempt for ${admin.email}`
    );
    return jsonError("Invalid email or password", 401);
  }

  await db.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });

  const token = await createSessionToken({
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
  });
  await setSessionCookie(token);
  await logActivity(
    { sub: admin.id, email: admin.email, name: admin.name, role: admin.role },
    "LOGIN",
    "Admin signed in"
  );

  return jsonOk({ admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } });
}
