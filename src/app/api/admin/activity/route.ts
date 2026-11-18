import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { jsonOk, requireAdmin, parsePagination } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;

  const { page, limit, skip, take } = parsePagination(req.nextUrl.searchParams, 20);
  const [items, total] = await Promise.all([
    db.activityLog.findMany({ orderBy: { createdAt: "desc" }, skip, take }),
    db.activityLog.count(),
  ]);
  return jsonOk({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}
