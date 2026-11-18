import { db } from "@/lib/db";
import { makeDeleteHandler, makeUpdateHandler, type CrudConfig } from "@/lib/admin-crud";
import { menuItemCreateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.menuItem,
  entity: "MENU_ITEM",
  createSchema: menuItemCreateSchema,
  updateSchema: menuItemCreateSchema.partial(),
  include: { category: { select: { id: true, nameEn: true, nameBn: true, slug: true } } },
  deleteGuard: async (id) => {
    const count = await db.orderItem.count({ where: { menuItemId: id } });
    if (count > 0) {
      return "This dish has order history and cannot be deleted. Set it unavailable instead.";
    }
    return null;
  },
};

export const PUT = makeUpdateHandler(config);
export const DELETE = makeDeleteHandler(config);
