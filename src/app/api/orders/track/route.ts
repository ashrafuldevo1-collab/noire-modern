import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  DB_NOT_CONFIGURED_MESSAGE,
  isDbUnavailable,
  jsonError,
  jsonOk,
  enforceRateLimit,
} from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const rl = enforceRateLimit(req, "order-track", 30, 60_000);
  if (rl) return rl;

  const sp = req.nextUrl.searchParams;
  const orderNumber = sp.get("orderNumber")?.trim() || "";
  const phone = sp.get("phone")?.trim() || "";

  if (!orderNumber || !phone) {
    return jsonError("Order number and phone are required", 422);
  }

  try {
    const order = await db.order.findFirst({
      where: { orderNumber: orderNumber.toUpperCase(), customerPhone: phone },
      include: { items: true },
    });

    if (!order) return jsonError("No order found with this number and phone", 404);

    return jsonOk({
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        createdAt: order.createdAt,
        customerName: order.customerName,
        deliveryAddress: order.deliveryAddress,
        items: order.items.map((i) => ({
          id: i.id,
          nameEn: i.nameEn,
          nameBn: i.nameBn,
          quantity: i.quantity,
          price: i.price,
        })),
      },
    });
  } catch (err) {
    if (isDbUnavailable(err)) {
      return jsonError(DB_NOT_CONFIGURED_MESSAGE, 503);
    }
    throw err;
  }
}
