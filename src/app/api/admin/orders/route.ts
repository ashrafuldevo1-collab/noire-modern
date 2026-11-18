import { db } from "@/lib/db";
import { makeListHandler, type CrudConfig } from "@/lib/admin-crud";

const config: CrudConfig = {
  delegate: db.order,
  entity: "ORDER",
  createSchema: undefined as never, // orders are created by the public checkout only
  include: { items: true },
  orderBy: { createdAt: "desc" },
  buildWhere: (sp) => {
    const where: Record<string, unknown> = {};
    const status = sp.get("status");
    const search = sp.get("search");
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
      ];
    }
    return where;
  },
};

export const GET = makeListHandler(config);
