import { db } from "@/lib/db";
import {
  makeCreateHandler,
  makeListHandler,
  type CrudConfig,
} from "@/lib/admin-crud";
import { menuItemCreateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.menuItem,
  entity: "MENU_ITEM",
  createSchema: menuItemCreateSchema,
  include: { category: { select: { id: true, nameEn: true, nameBn: true, slug: true } } },
  orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  buildWhere: (sp) => {
    const where: Record<string, unknown> = {};
    const search = sp.get("search");
    const categoryId = sp.get("category");
    if (search) {
      where.OR = [
        { nameEn: { contains: search } },
        { nameBn: { contains: search } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    return where;
  },
};

export const GET = makeListHandler(config);
export const POST = makeCreateHandler(config);
