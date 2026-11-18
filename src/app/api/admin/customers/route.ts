import { db } from "@/lib/db";
import { jsonOk, requireAdmin, parsePagination } from "@/lib/api-utils";

export async function GET(req: Parameters<typeof requireAdmin>[0]) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;

  const sp = new URL(req.url).searchParams;
  const { page, limit, skip, take } = parsePagination(sp, 20);
  const search = sp.get("search");

  const where = search
    ? { OR: [{ name: { contains: search } }, { phone: { contains: search } }, { email: { contains: search } }] }
    : {};

  const [items, total] = await Promise.all([
    db.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: { _count: { select: { orders: true, reservations: true } } },
    }),
    db.customer.count({ where }),
  ]);

  return jsonOk({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}
