import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { isDbUnavailable, jsonError, jsonOk, enforceRateLimit } from "@/lib/api-utils";
import { demoMenuItemDetail } from "@/lib/demo-data";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const rl = enforceRateLimit(req, "menu-item", 120, 60_000);
  if (rl) return rl;

  const { id } = await ctx.params;

  try {
    const item = await db.menuItem.findUnique({
      where: { id },
      include: { category: { select: { id: true, nameEn: true, nameBn: true, slug: true } } },
    });
    if (!item) return jsonError("Menu item not found", 404);

    const [related, reviews] = await Promise.all([
      db.menuItem.findMany({
        where: { categoryId: item.categoryId, isAvailable: true, id: { not: item.id } },
        take: 4,
        orderBy: [{ isPopular: "desc" }, { createdAt: "desc" }],
        include: { category: { select: { id: true, nameEn: true, nameBn: true, slug: true } } },
      }),
      db.review.findMany({
        where: { menuItemId: id, isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);

    return jsonOk({ item, related, reviews });
  } catch (err) {
    if (isDbUnavailable(err)) {
      const detail = demoMenuItemDetail(id);
      if (!detail) return jsonError("Menu item not found", 404);
      return jsonOk(detail);
    }
    throw err;
  }
}
