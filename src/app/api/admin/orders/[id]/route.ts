import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-utils";
import { makeUpdateHandler, type CrudConfig } from "@/lib/admin-crud";
import { orderUpdateSchema } from "@/lib/schemas";

const config: CrudConfig = {
  delegate: db.order,
  entity: "ORDER",
  createSchema: undefined as never,
  updateSchema: orderUpdateSchema,
  include: { items: true },
};

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const { id } = await ctx.params;
  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return jsonError("Order not found", 404);
  return jsonOk({ order });
}

export const PUT = makeUpdateHandler(config);
