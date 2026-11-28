import { db } from "@/lib/db";
import { isDbUnavailable, jsonOk } from "@/lib/api-utils";
import { demoOffers } from "@/lib/demo-data";

export async function GET() {
  try {
    const now = new Date();
    const offers = await db.offer.findMany({
      where: {
        isActive: true,
        OR: [{ validUntil: null }, { validUntil: { gte: now } }],
      },
      orderBy: { createdAt: "desc" },
    });
    return jsonOk({ offers });
  } catch (err) {
    if (isDbUnavailable(err)) {
      return jsonOk({ offers: demoOffers() });
    }
    throw err;
  }
}
