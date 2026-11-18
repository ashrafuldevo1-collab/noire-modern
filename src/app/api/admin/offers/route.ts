import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { jsonOk, requireAdmin, parseBody, adminLog } from "@/lib/api-utils";
import { offerCreateSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const offers = await db.offer.findMany({ orderBy: { createdAt: "desc" } });
  return jsonOk({ offers });
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const parsed = await parseBody(req, offerCreateSchema);
  if (!parsed.ok) return parsed.response;
  try {
    const offer = await db.offer.create({ data: parsed.data });
    await adminLog(guard.session, "CREATE_OFFER", JSON.stringify(offer.id));
    return jsonOk({ offer }, 201);
  } catch (e) {
    console.error("create offer", e);
    return jsonOk({ error: "Failed to create offer" }, 500);
  }
}
