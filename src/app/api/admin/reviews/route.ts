import { db } from "@/lib/db";
import { makeListHandler, type CrudConfig } from "@/lib/admin-crud";

const config: CrudConfig = {
  delegate: db.review,
  entity: "REVIEW",
  createSchema: undefined as never, // reviews are created by the public form
  include: { menuItem: { select: { id: true, nameEn: true, nameBn: true, image: true } } },
  orderBy: { createdAt: "desc" },
  buildWhere: (sp) => {
    const where: Record<string, unknown> = {};
    const approved = sp.get("approved");
    if (approved === "1") where.isApproved = true;
    if (approved === "0") where.isApproved = false;
    return where;
  },
};

export const GET = makeListHandler(config);
