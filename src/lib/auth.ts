import "server-only";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { db } from "@/lib/db";

const SESSION_COOKIE = "noire_admin_session";
const SESSION_TTL_HOURS = 8;

function getSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "noire-dev-secret-change-in-production-9f8e7d6c5b4a";
  return new TextEncoder().encode(secret);
}

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
}

// ---------- Password hashing (bcrypt, 12 rounds) ----------
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// ---------- Session JWT ----------
export async function createSessionToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("noire")
    .setExpirationTime(`${SESSION_TTL_HOURS}h`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { issuer: "noire" });
    return {
      sub: String(payload.sub || payload.sub),
      email: String(payload.email || ""),
      name: String(payload.name || ""),
      role: String(payload.role || "ADMIN"),
    };
  } catch {
    return null;
  }
}

// ---------- Cookie helpers ----------
export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_HOURS * 60 * 60,
    path: "/",
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 0, path: "/" });
}

/**
 * Verify the admin session from the request cookie.
 * Returns the session payload or null. Also re-validates that the admin
 * still exists and is active in the database (defense against revoked users).
 */
export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;
  const admin = await db.adminUser.findUnique({ where: { id: payload.sub } });
  if (!admin || !admin.isActive || admin.email !== payload.email) return null;
  return payload;
}

/**
 * CSRF / Origin protection: mutating requests must originate from the same host.
 */
export async function assertSameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("host");
  if (!origin) return true; // same-origin fetches may omit Origin in some clients
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// ---------- Activity logging ----------
export async function logActivity(
  session: AdminSessionPayload | null,
  action: string,
  details?: string
) {
  try {
    await db.activityLog.create({
      data: {
        adminId: session?.sub ?? null,
        adminEmail: session?.email ?? null,
        action,
        details: details ? details.slice(0, 2000) : null,
      },
    });
  } catch (e) {
    console.error("activity log failed", e);
  }
}
