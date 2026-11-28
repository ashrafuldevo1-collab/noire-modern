import { db } from "@/lib/db";
import { isDbUnavailable, jsonOk } from "@/lib/api-utils";
import { DEMO_CATEGORIES } from "@/lib/demo-data";

export async function GET() {
  try {
    const categories = await db.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { items: { where: { isAvailable: true } } } },
      },
    });
    return jsonOk({
      categories: categories.map((c) => ({
        id: c.id,
        nameEn: c.nameEn,
        nameBn: c.nameBn,
        slug: c.slug,
        descriptionEn: c.descriptionEn,
        descriptionBn: c.descriptionBn,
        image: c.image,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
        itemCount: c._count.items,
      })),
    });
  } catch (err) {
    if (isDbUnavailable(err)) {
      return jsonOk({ categories: DEMO_CATEGORIES });
    }
    throw err;
  }
}
