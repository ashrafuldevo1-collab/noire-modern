import { db } from "@/lib/db";
import { makeDeleteHandler, makeUpdateHandler, type CrudConfig } from "@/lib/admin-crud";
import { reservationUpdateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.reservation,
  entity: "RESERVATION",
  createSchema: undefined as never,
  updateSchema: reservationUpdateSchema,
  include: { table: true },
};

export const PUT = makeUpdateHandler(config);
export const DELETE = makeDeleteHandler(config);
