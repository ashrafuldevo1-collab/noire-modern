import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin, parsePagination, parseBody, adminLog } from "@/lib/api-utils";
import { categoryCreateSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;

  const { skip, take } = parsePagination(req.nextUrl.searchParams, 100);
  const [categories, total] = await Promise.all([
    db.category.findMany({
      orderBy: { sortOrder: "asc" },
      skip,
      take,
      include: { _count: { select: { items: true } } },
    }),
    db.category.count(),
  ]);
  return jsonOk({ categories, total });
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const parsed = await parseBody(req, categoryCreateSchema);
  if (!parsed.ok) return parsed.response;
  try {
    const category = await db.category.create({ data: parsed.data, include: { _count: { select: { items: true } } } });
    await adminLog(guard.session, "CREATE_CATEGORY", JSON.stringify(category.id));
    return jsonOk({ category }, 201);
  } catch (e: unknown) {
    const code = (e as { code?: string }).code;
    if (code === "P2002") return jsonError("A category with this slug already exists", 409);
    return jsonError("Failed to create category", 500);
  }
}
