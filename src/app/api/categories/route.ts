import { db } from "@/lib/db";
import { jsonOk } from "@/lib/api-utils";

export async function GET() {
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
}
