import { db } from "@/lib/db";
import { makeDeleteHandler, makeUpdateHandler, type CrudConfig } from "@/lib/admin-crud";
import { reviewUpdateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.review,
  entity: "REVIEW",
  createSchema: undefined as never,
  updateSchema: reviewUpdateSchema,
  include: { menuItem: { select: { id: true, nameEn: true, nameBn: true, image: true } } },
};

export const PUT = makeUpdateHandler(config);
export const DELETE = makeDeleteHandler(config);
