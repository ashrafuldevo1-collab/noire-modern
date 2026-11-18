import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;

  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [
      totalOrders,
      todayOrders,
      revenueAgg,
      todayRevenueAgg,
      totalReservations,
      pendingReservations,
      pendingOrders,
      totalCustomers,
      totalReviews,
      pendingReviews,
      totalMenuItems,
      recentOrders,
      recentReservations,
      recentActivities,
      weekOrders,
      popularRows,
    ] = await Promise.all([
      db.order.count(),
      db.order.count({ where: { createdAt: { gte: startOfToday } } }),
      db.order.aggregate({ _sum: { total: true }, where: { status: { not: "CANCELLED" } } }),
      db.order.aggregate({
        _sum: { total: true },
        where: { createdAt: { gte: startOfToday }, status: { not: "CANCELLED" } },
      }),
      db.reservation.count(),
      db.reservation.count({ where: { status: "PENDING" } }),
      db.order.count({ where: { status: "PENDING" } }),
      db.customer.count(),
      db.review.count(),
      db.review.count({ where: { isApproved: false } }),
      db.menuItem.count(),
      db.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { items: true },
      }),
      db.reservation.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { table: true } }),
      db.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
      db.order.findMany({
        where: { createdAt: { gte: sevenDaysAgo }, status: { not: "CANCELLED" } },
        select: { createdAt: true, total: true },
      }),
      db.orderItem.groupBy({
        by: ["menuItemId"],
        _sum: { quantity: true, price: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

    // Build 7-day revenue series
    const revenue7d: { date: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(startOfToday);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayTotal = weekOrders
        .filter((o) => o.createdAt.toISOString().slice(0, 10) === key)
        .reduce((s, o) => s + o.total, 0);
      revenue7d.push({ date: key, total: Math.round(dayTotal * 100) / 100 });
    }

    // Popular dishes
    const dishIds = popularRows.map((r) => r.menuItemId);
    const dishes = await db.menuItem.findMany({ where: { id: { in: dishIds } } });
    const dishMap = new Map(dishes.map((d) => [d.id, d]));
    const popularDishes = popularRows.map((r) => {
      const d = dishMap.get(r.menuItemId);
      return {
        nameEn: d?.nameEn ?? "Unknown",
        nameBn: d?.nameBn ?? "অজানা",
        image: d?.image ?? null,
        qty: r._sum.quantity ?? 0,
        revenue: Math.round((r._sum.quantity ?? 0) * (r._sum.price ?? 0) * 100) / 100,
      };
    });

    return jsonOk({
      totalOrders,
      todayOrders,
      totalRevenue: Math.round((revenueAgg._sum.total ?? 0) * 100) / 100,
      todayRevenue: Math.round((todayRevenueAgg._sum.total ?? 0) * 100) / 100,
      totalReservations,
      pendingReservations,
      pendingOrders,
      totalCustomers,
      totalReviews,
      pendingReviews,
      totalMenuItems,
      popularDishes,
      revenue7d,
      recentOrders,
      recentReservations,
      recentActivities,
    });
  } catch (e) {
    console.error("admin stats", e);
    return jsonError("Failed to compute dashboard statistics", 500);
  }
}
