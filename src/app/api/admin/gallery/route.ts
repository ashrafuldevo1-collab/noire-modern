import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { jsonOk, requireAdmin, parseBody, adminLog } from "@/lib/api-utils";
import { galleryCreateSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const images = await db.gallery.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return jsonOk({ images });
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const parsed = await parseBody(req, galleryCreateSchema);
  if (!parsed.ok) return parsed.response;
  const image = await db.gallery.create({ data: parsed.data });
  await adminLog(guard.session, "CREATE_GALLERY", JSON.stringify(image.id));
  return jsonOk({ image }, 201);
}
