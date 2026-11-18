import "server-only";
 
// NOIRÉ — Generic admin CRUD handler factory.
// Keeps every admin resource consistent: auth guard, CSRF origin check,
// zod validation, pagination, search and audit logging.

import { NextRequest, NextResponse } from "next/server";
import { ZodSchema } from "zod";
import { requireAdmin, parseBody, jsonError, jsonOk, parsePagination, adminLog } from "@/lib/api-utils";
import { db } from "@/lib/db";
import type { AdminSessionPayload } from "@/lib/auth";

interface PrismaDelegate {
  findMany(args: any): Promise<any[]>;
  findUnique(args: any): Promise<any>;
  create(args: any): Promise<any>;
  update(args: any): Promise<any>;
  delete(args: any): Promise<any>;
  count(args: any): Promise<number>;
}

export interface CrudConfig {
  delegate: PrismaDelegate;
  entity: string; // e.g. "MENU_ITEM" for audit logs
  createSchema: ZodSchema;
  updateSchema: ZodSchema;
  include?: any;
  orderBy?: any;
  /** Build a prisma where clause from admin query params (search/status/category...) */
  buildWhere?: (searchParams: URLSearchParams) => any;
  /** Return an error message if the record cannot be deleted, otherwise null */
  deleteGuard?: (id: string) => Promise<string | null>;
  /** Hook after create/update/delete for extra logging */
  afterMutation?: (
    session: AdminSessionPayload,
    action: string,
    record: any
  ) => Promise<void>;
}

export function makeListHandler(cfg: CrudConfig) {
  return async function GET(req: NextRequest) {
    const guard = await requireAdmin(req);
    if (!guard.ok) return guard.response;
    try {
      const sp = req.nextUrl.searchParams;
      const { page, limit, skip, take } = parsePagination(sp);
      const where = cfg.buildWhere ? cfg.buildWhere(sp) : {};
      const [items, total] = await Promise.all([
        cfg.delegate.findMany({
          where,
          include: cfg.include,
          orderBy: cfg.orderBy ?? { createdAt: "desc" },
          skip,
          take,
        }),
        cfg.delegate.count({ where }),
      ]);
      return jsonOk({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (e) {
      console.error(`admin list ${cfg.entity}`, e);
      return jsonError("Failed to fetch records", 500);
    }
  };
}

export function makeCreateHandler(cfg: CrudConfig) {
  return async function POST(req: NextRequest) {
    const guard = await requireAdmin(req);
    if (!guard.ok) return guard.response;
    const parsed = await parseBody(req, cfg.createSchema);
    if (!parsed.ok) return parsed.response;
    try {
      const record = await cfg.delegate.create({ data: parsed.data, include: cfg.include });
      await adminLog(guard.session, `CREATE_${cfg.entity}`, JSON.stringify(record.id));
      await cfg.afterMutation?.(guard.session, "CREATE", record);
      return jsonOk({ item: record }, 201);
    } catch (e: any) {
      console.error(`admin create ${cfg.entity}`, e);
      if (e?.code === "P2002") return jsonError("A record with this unique value already exists", 409);
      return jsonError("Failed to create record", 500);
    }
  };
}

export function makeUpdateHandler(cfg: CrudConfig) {
  return async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    const guard = await requireAdmin(req);
    if (!guard.ok) return guard.response;
    const { id } = await ctx.params;
    const parsed = await parseBody(req, cfg.updateSchema);
    if (!parsed.ok) return parsed.response;
    try {
      const existing = await cfg.delegate.findUnique({ where: { id } });
      if (!existing) return jsonError("Record not found", 404);
      const clean: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(parsed.data as Record<string, unknown>)) {
        if (v !== undefined) clean[k] = v;
      }
      const record = await cfg.delegate.update({ where: { id }, data: clean, include: cfg.include });
      await adminLog(guard.session, `UPDATE_${cfg.entity}`, JSON.stringify({ id, ...clean }));
      await cfg.afterMutation?.(guard.session, "UPDATE", record);
      return jsonOk({ item: record });
    } catch (e: any) {
      console.error(`admin update ${cfg.entity}`, e);
      if (e?.code === "P2002") return jsonError("A record with this unique value already exists", 409);
      return jsonError("Failed to update record", 500);
    }
  };
}

export function makeDeleteHandler(cfg: CrudConfig) {
  return async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    const guard = await requireAdmin(req);
    if (!guard.ok) return guard.response;
    const { id } = await ctx.params;
    try {
      const guardMsg = cfg.deleteGuard ? await cfg.deleteGuard(id) : null;
      if (guardMsg) return jsonError(guardMsg, 409);
      await cfg.delegate.delete({ where: { id } });
      await adminLog(guard.session, `DELETE_${cfg.entity}`, JSON.stringify({ id }));
      await cfg.afterMutation?.(guard.session, "DELETE", { id });
      return jsonOk({ ok: true });
    } catch (e: any) {
      console.error(`admin delete ${cfg.entity}`, e);
      if (e?.code === "P2025") return jsonError("Record not found", 404);
      if (e?.code === "P2003") return jsonError("Cannot delete: this record is referenced by other data", 409);
      return jsonError("Failed to delete record", 500);
    }
  };
}

export { db };
export { NextResponse };
