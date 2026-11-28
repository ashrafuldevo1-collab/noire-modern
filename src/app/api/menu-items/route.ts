import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { isDbUnavailable, jsonOk, parsePagination, enforceRateLimit } from "@/lib/api-utils";
import { demoMenuItems } from "@/lib/demo-data";

export async function GET(req: NextRequest) {
  const rl = enforceRateLimit(req, "menu", 120, 60_000);
  if (rl) return rl;

  const sp = req.nextUrl.searchParams;
  const { page, limit, skip, take } = parsePagination(sp, 24);
  const category = sp.get("category");
  const search = sp.get("search");
  const featured = sp.get("featured") === "1";
  const popular = sp.get("popular") === "1";
  const special = sp.get("special") === "1";

  try {
    const where: Record<string, unknown> = { isAvailable: true };
    if (category) {
      const cat = await db.category.findUnique({ where: { slug: category } });
      where.categoryId = cat ? cat.id : "__none__";
    }
    if (featured) where.isFeatured = true;
    if (popular) where.isPopular = true;
    if (special) where.isChefsSpecial = true;
    if (search) {
      where.OR = [
        { nameEn: { contains: search } },
        { nameBn: { contains: search } },
        { descriptionEn: { contains: search } },
        { descriptionBn: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      db.menuItem.findMany({
        where,
        include: { category: { select: { id: true, nameEn: true, nameBn: true, slug: true } } },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        skip,
        take,
      }),
      db.menuItem.count({ where }),
    ]);

    return jsonOk({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    if (isDbUnavailable(err)) {
      const fallback = demoMenuItems({ category, search, featured, popular, special, page, limit });
      return jsonOk(fallback);
    }
    throw err;
  }
}
