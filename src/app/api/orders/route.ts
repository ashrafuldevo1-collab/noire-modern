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
import { publicOrderSchema } from "@/lib/schemas";

function genOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `NOIR-O-${ts}${rnd}`;
}

export async function POST(req: NextRequest) {
  const rl = enforceRateLimit(req, "order-create", 8, 10 * 60_000);
  if (rl) return rl;

  const parsed = await parseBody(req, publicOrderSchema);
  if (!parsed.ok) return parsed.response;
  const data = parsed.data;

  try {
    const settings = await db.websiteSettings.findUnique({ where: { id: "main" } });

    // Online payment must actually be configured by the admin; never pretend success.
    if (data.paymentMethod === "ONLINE" && !(settings?.onlinePaymentEnabled ?? false)) {
      return jsonError(
        "Online payment is not configured yet. Please choose Cash on Delivery.",
        400
      );
    }

    // Fetch real prices from the DB — never trust client-side prices
    const ids = data.items.map((i) => i.menuItemId);
    const menuItems = await db.menuItem.findMany({ where: { id: { in: ids }, isAvailable: true } });
    const itemMap = new Map(menuItems.map((m) => [m.id, m]));

    const orderItemsData: {
      menuItemId: string;
      nameEn: string;
      nameBn: string;
      image: string;
      price: number;
      quantity: number;
    }[] = [];
    let subtotal = 0;

    for (const line of data.items) {
      const item = itemMap.get(line.menuItemId);
      if (!item) {
        return jsonError(`A dish in your cart is no longer available`, 409);
      }
      const unitPrice = item.discountedPrice ?? item.price;
      subtotal += unitPrice * line.quantity;
      orderItemsData.push({
        menuItemId: item.id,
        nameEn: item.nameEn,
        nameBn: item.nameBn,
        image: item.image,
        price: unitPrice,
        quantity: line.quantity,
      });
    }

    const deliveryFee = settings?.deliveryFee ?? 80;
    const taxPercent = settings?.taxPercent ?? 0;
    const tax = Math.round(subtotal * (taxPercent / 100) * 100) / 100;
    const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;

    const customer = await db.customer.upsert({
      where: { phone: data.customerPhone },
      update: { name: data.customerName, email: data.customerEmail || null, address: data.deliveryAddress },
      create: {
        name: data.customerName,
        phone: data.customerPhone,
        email: data.customerEmail || null,
        address: data.deliveryAddress,
      },
    });

    const order = await db.order.create({
      data: {
        orderNumber: genOrderNumber(),
        customerId: customer.id,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || null,
        deliveryAddress: data.deliveryAddress,
        notes: data.notes || null,
        subtotal,
        deliveryFee,
        discount: 0,
        total,
        paymentMethod: data.paymentMethod,
        paymentStatus: "PENDING", // COD: collected on delivery; ONLINE: only a real gateway confirmation can set PAID
        status: "PENDING",
        items: { create: orderItemsData },
      },
      include: { items: true },
    });

    return jsonOk(
      {
        order: {
          orderNumber: order.orderNumber,
          total: order.total,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          status: order.status,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          createdAt: order.createdAt,
        },
        message: "Order placed successfully. We will call you to confirm.",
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
