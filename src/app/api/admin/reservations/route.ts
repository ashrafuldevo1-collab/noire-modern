import { db } from "@/lib/db";
import { makeListHandler, type CrudConfig } from "@/lib/admin-crud";

const config: CrudConfig = {
  delegate: db.reservation,
  entity: "RESERVATION",
  createSchema: undefined as never, // reservations are created by the public form
  include: { table: true },
  orderBy: [{ date: "desc" }, { time: "desc" }],
  buildWhere: (sp) => {
    const where: Record<string, unknown> = {};
    const status = sp.get("status");
    const date = sp.get("date");
    const search = sp.get("search");
    if (status) where.status = status;
    if (date) where.date = date;
    if (search) {
      where.OR = [
        { reservationNumber: { contains: search } },
        { name: { contains: search } },
        { phone: { contains: search } },
      ];
    }
    return where;
  },
};

export const GET = makeListHandler(config);
