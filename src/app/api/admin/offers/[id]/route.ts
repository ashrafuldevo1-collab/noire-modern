import { db } from "@/lib/db";
import { makeDeleteHandler, makeUpdateHandler, type CrudConfig } from "@/lib/admin-crud";
import { offerCreateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.offer,
  entity: "OFFER",
  createSchema: offerCreateSchema,
  updateSchema: offerCreateSchema.partial(),
};

export const PUT = makeUpdateHandler(config);
export const DELETE = makeDeleteHandler(config);
