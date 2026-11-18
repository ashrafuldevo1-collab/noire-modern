import { db } from "@/lib/db";
import { makeDeleteHandler, makeUpdateHandler, type CrudConfig } from "@/lib/admin-crud";
import { galleryCreateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.gallery,
  entity: "GALLERY",
  createSchema: galleryCreateSchema,
  updateSchema: galleryCreateSchema.partial(),
};

export const PUT = makeUpdateHandler(config);
export const DELETE = makeDeleteHandler(config);
