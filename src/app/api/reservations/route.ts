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
import { publicReservationSchema } from "@/lib/schemas";

function genNumber(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `${prefix}-${ts}${rnd}`;
}

export async function POST(req: NextRequest) {
  const rl = enforceRateLimit(req, "reservation-create", 6, 10 * 60_000);
  if (rl) return rl;

  const parsed = await parseBody(req, publicReservationSchema);
  if (!parsed.ok) return parsed.response;
  const data = parsed.data;

  // Reject past dates
  const today = new Date().toISOString().slice(0, 10);
  if (data.date < today) {
    return jsonError("Please choose a future date", 422);
  }

  try {
    // Check slot availability (capacity model, same as availability endpoint)
    const tables = await db.table.findMany({ where: { isActive: true }, orderBy: { capacity: "asc" } });
    const totalCapacity = tables.reduce((s, t) => s + t.capacity, 0);
    if (totalCapacity === 0) return jsonError("Online reservations are currently unavailable", 503);

    const sameSlot = await db.reservation.findMany({
      where: { date: data.date, time: data.time, status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] } },
      select: { guests: true },
    });
    const used = sameSlot.reduce((s, r) => s + r.guests, 0);
    if (used + data.guests > totalCapacity) {
      return jsonError("This time slot is fully booked. Please choose another time.", 409);
    }

    // Auto-assign a free table with sufficient capacity (no booking clash on that table)
    const busyTableIds = new Set(
      (
        await db.reservation.findMany({
          where: { date: data.date, time: data.time, tableId: { not: null }, status: { in: ["PENDING", "CONFIRMED"] } },
          select: { tableId: true },
        })
      ).map((r) => r.tableId)
    );
    const freeTable = tables.find((t) => t.capacity >= data.guests && !busyTableIds.has(t.id)) || null;

    // Upsert customer by phone
    const customer = await db.customer.upsert({
      where: { phone: data.phone },
      update: { name: data.name, email: data.email || null },
      create: { name: data.name, phone: data.phone, email: data.email || null },
    });

    const reservation = await db.reservation.create({
      data: {
        reservationNumber: genNumber("NOIR-R"),
        customerId: customer.id,
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        date: data.date,
        time: data.time,
        guests: data.guests,
        tableId: freeTable?.id ?? null,
        specialRequests: data.specialRequests || null,
        status: "PENDING",
      },
      include: { table: true },
    });

    return jsonOk(
      {
        reservation: {
          reservationNumber: reservation.reservationNumber,
          date: reservation.date,
          time: reservation.time,
          guests: reservation.guests,
          status: reservation.status,
        },
        message: "Reservation request received. We will confirm shortly.",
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
