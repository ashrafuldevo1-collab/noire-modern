import { db } from "@/lib/db";
import { makeDeleteHandler, makeUpdateHandler, type CrudConfig } from "@/lib/admin-crud";
import { tableCreateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.table,
  entity: "TABLE",
  createSchema: tableCreateSchema,
  updateSchema: tableCreateSchema.partial(),
  deleteGuard: async (id) => {
    const count = await db.reservation.count({
      where: { tableId: id, status: { in: ["PENDING", "CONFIRMED"] } },
    });
    if (count > 0) {
      return `Cannot delete: table has ${count} upcoming reservation(s). Reassign them first.`;
    }
    return null;
  },
};

export const PUT = makeUpdateHandler(config);
export const DELETE = makeDeleteHandler(config);
