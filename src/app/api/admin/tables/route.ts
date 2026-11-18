import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { jsonOk, requireAdmin, parseBody, adminLog } from "@/lib/api-utils";
import { tableCreateSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const tables = await db.table.findMany({ orderBy: { name: "asc" } });
  return jsonOk({ tables });
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const parsed = await parseBody(req, tableCreateSchema);
  if (!parsed.ok) return parsed.response;
  const table = await db.table.create({ data: parsed.data });
  await adminLog(guard.session, "CREATE_TABLE", JSON.stringify(table.id));
  return jsonOk({ table }, 201);
}
