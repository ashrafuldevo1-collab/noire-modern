import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  DB_NOT_CONFIGURED_MESSAGE,
  isDbUnavailable,
  jsonError,
  jsonOk,
  parseBody,
  enforceRateLimit,
} from "@/lib/api-utils";
import { publicReviewSchema } from "@/lib/schemas";
import { demoReviews } from "@/lib/demo-data";

export async function GET(req: NextRequest) {
  const rl = enforceRateLimit(req, "reviews-get", 60, 60_000);
  if (rl) return rl;

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(sp.get("limit") || "9", 10) || 9));

  try {
    const where = { isApproved: true };
    const [reviews, total] = await Promise.all([
      db.review.findMany({
        where,
        include: { menuItem: { select: { id: true, nameEn: true, nameBn: true, image: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.review.count({ where }),
    ]);

    const ratingRows = await db.review.groupBy({
      by: ["rating"],
      where,
      _count: { rating: true },
    });

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let weighted = 0;
    for (const row of ratingRows) {
      distribution[row.rating] = row._count.rating;
      weighted += row.rating * row._count.rating;
    }
    const count = total;
    const avg = count > 0 ? Math.round((weighted / count) * 10) / 10 : 0;

    return jsonOk({
      reviews,
      total: count,
      page,
      pages: Math.max(1, Math.ceil(count / limit)),
      stats: { avg, count, distribution },
    });
  } catch (err) {
    if (isDbUnavailable(err)) {
      return jsonOk(demoReviews(page, limit));
    }
    throw err;
  }
}

export async function POST(req: NextRequest) {
  const rl = enforceRateLimit(req, "reviews-post", 5, 10 * 60_000);
  if (rl) return rl;

  const parsed = await parseBody(req, publicReviewSchema);
  if (!parsed.ok) return parsed.response;
  const data = parsed.data;

  try {
    const review = await db.review.create({
      data: {
        customerName: data.customerName,
        email: data.email || null,
        rating: data.rating,
        title: data.title || null,
        comment: data.comment,
        menuItemId: data.menuItemId || null,
        isApproved: false, // requires admin approval before publishing
      },
    });

    return jsonOk(
      {
        review: { id: review.id, isApproved: review.isApproved },
        message: "Thank you! Your review is pending moderation and will appear soon.",
      },
      201
    );
  } catch (err) {
    if (isDbUnavailable(err)) {
      return jsonError(DB_NOT_CONFIGURED_MESSAGE, 503);
    }
    throw err;
  }
}
