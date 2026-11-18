import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { jsonOk, requireAdmin, parseBody, adminLog } from "@/lib/api-utils";
import { settingsUpdateSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  let settings = await db.websiteSettings.findUnique({ where: { id: "main" } });
  if (!settings) {
    settings = await db.websiteSettings.create({ data: { id: "main" } });
  }
  return jsonOk({ settings });
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;

  const parsed = await parseBody(req, settingsUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data as Record<string, unknown>)) {
    if (v !== undefined) clean[k] = v;
  }

  const settings = await db.websiteSettings.upsert({
    where: { id: "main" },
    update: clean,
    create: { id: "main", ...clean },
  });

  await adminLog(guard.session, "UPDATE_SETTINGS", JSON.stringify(Object.keys(clean)));
  return jsonOk({ settings });
}
