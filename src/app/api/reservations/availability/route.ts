import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { isDbUnavailable, jsonOk } from "@/lib/api-utils";
import { demoAvailability } from "@/lib/demo-data";

/**
 * Slot availability for a given date.
 * Capacity model: each open slot can host guests up to the combined capacity of
 * all active tables. Slots overlapping confirmed/pending reservations reduce
 * the remaining capacity.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const date = sp.get("date"); // YYYY-MM-DD
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return jsonOk({ slots: [], closed: true });
  }

  try {
    const settings = await db.websiteSettings.findUnique({ where: { id: "main" } });
    const slotMinutes = settings?.reservationSlotMinutes ?? 60;

    // Opening hours for the weekday
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const weekday = days[new Date(`${date}T12:00:00`).getDay()];
    let hours: { open: string; close: string; closed?: boolean } | null = null;
    try {
      const parsed = JSON.parse(settings?.openingHours || "{}");
      hours = parsed[weekday] ?? null;
    } catch {
      hours = { open: "12:00", close: "23:00" };
    }
    if (!hours || hours.closed) {
      return jsonOk({ slots: [], closed: true });
    }

    const tables = await db.table.findMany({ where: { isActive: true } });
    const totalCapacity = tables.reduce((sum, t) => sum + t.capacity, 0);
    if (totalCapacity === 0) return jsonOk({ slots: [], closed: false });

    // Build slot list
    const toMin = (hhmm: string) => {
      const [h, m] = hhmm.split(":").map(Number);
      return h * 60 + m;
    };
    const slots: { time: string; remaining: number; total: number }[] = [];
    const start = toMin(hours.open);
    const end = toMin(hours.close);

    const reservations = await db.reservation.findMany({
      where: {
        date,
        status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
      },
      select: { time: true, guests: true },
    });
    const booked = new Map<string, number>();
    for (const r of reservations) {
      booked.set(r.time, (booked.get(r.time) || 0) + r.guests);
    }

    // If the date is today, skip past slots
    const todayStr = new Date().toISOString().slice(0, 10);
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();

    for (let t = start; t + slotMinutes <= end; t += slotMinutes) {
      const hh = String(Math.floor(t / 60)).padStart(2, "0");
      const mm = String(t % 60).padStart(2, "0");
      const time = `${hh}:${mm}`;
      if (date === todayStr && t <= nowMin + 30) continue; // need 30 min lead time
      const used = booked.get(time) || 0;
      slots.push({ time, remaining: Math.max(0, totalCapacity - used), total: totalCapacity });
    }

    return jsonOk({ slots, closed: false });
  } catch (err) {
    if (isDbUnavailable(err)) {
      // Demo mode: slots derived from bundled opening hours.
      return jsonOk(demoAvailability(date));
    }
    throw err;
  }
}
