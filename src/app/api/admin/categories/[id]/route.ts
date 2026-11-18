import { db } from "@/lib/db";
import { makeDeleteHandler, makeUpdateHandler, type CrudConfig } from "@/lib/admin-crud";
import { categoryCreateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.category,
  entity: "CATEGORY",
  createSchema: categoryCreateSchema,
  updateSchema: categoryCreateSchema.partial(),
  include: { _count: { select: { items: true } } },
  deleteGuard: async (id) => {
    const count = await db.menuItem.count({ where: { categoryId: id } });
    if (count > 0) {
      return `Cannot delete: category still contains ${count} menu item(s). Move or delete them first.`;
    }
    return null;
  },
};

export const PUT = makeUpdateHandler(config);
export const DELETE = makeDeleteHandler(config);
