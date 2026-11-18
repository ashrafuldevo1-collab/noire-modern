import { db } from "@/lib/db";
import { jsonOk } from "@/lib/api-utils";

export async function GET() {
  const now = new Date();
  const offers = await db.offer.findMany({
    where: {
      isActive: true,
      OR: [{ validUntil: null }, { validUntil: { gte: now } }],
    },
    orderBy: { createdAt: "desc" },
  });
  return jsonOk({ offers });
}
