import { NextRequest } from "next/server";
import { clearSessionCookie, getAdminSession, logActivity } from "@/lib/auth";
import { assertSameOrigin, jsonError, jsonOk } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  const sameOrigin = await assertSameOrigin();
  if (!sameOrigin) return jsonError("Cross-origin request rejected", 403);

  const session = await getAdminSession();
  if (session) {
    await logActivity(session, "LOGOUT", "Admin signed out");
  }
  await clearSessionCookie();
  return jsonOk({ ok: true });
}
