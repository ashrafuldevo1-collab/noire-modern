"use client";

// NOIRÉ — Admin › Restaurant tables management.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Armchair, Loader2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api-client";
import type { RestaurantTable } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { localizeNumber } from "@/lib/i18n";
import { AdminPageHeader, ConfirmDelete } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TableForm {
  name: string;
  capacity: string;
  location: string;
  isActive: boolean;
}

const emptyForm: TableForm = {
  name: "",
  capacity: "4",
  location: "",
  isActive: true,
};

// Mirrors src/lib/schemas.ts tableCreateSchema. Messages are i18n keys.
const tableSchema = z.object({
  name: z.string().trim().min(1, "adminTable.err.name").max(60, "adminTable.err.name"),
  capacity: z
    .number({ message: "adminTable.err.capacity" })
    .int("adminTable.err.capacity")
    .min(1, "adminTable.err.capacity")
    .max(40, "adminTable.err.capacity"),
  location: z.string().max(60, "adminTable.err.name").nullable(),
});

export function AdminTables() {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<RestaurantTable | null>(null);
  const [form, setForm] = useState<TableForm>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const query = useQuery({
    queryKey: ["admin-tables"],
    queryFn: () => adminApi.listTables(),
  });
  const tables = query.data?.tables ?? [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-tables"] });
    queryClient.invalidateQueries({ queryKey: ["admin-reservations"] });
  };

  const saveMut = useMutation({
    mutationFn: (vars: { id: string | null; data: Partial<RestaurantTable> }) =>
      adminApi.saveTable(vars.id, vars.data),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminTable.saved"));
      setDialogOpen(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => adminApi.deleteTable(id),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminTable.deleted"));
    },
  });

  const toggleMut = useMutation({
    mutationFn: (vars: { id: string; isActive: boolean }) =>
      adminApi.saveTable(vars.id, { isActive: vars.isActive }),
    onSuccess: () => invalidate(),
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const setField = <K extends keyof TableForm>(key: K, value: TableForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (table: RestaurantTable) => {
    setEditing(table);
    setForm({
      name: table.name,
      capacity: String(table.capacity),
      location: table.location ?? "",
      isActive: table.isActive,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const submit = () => {
    const parsed = tableSchema.safeParse({
      name: form.name,
      capacity:
        form.capacity.trim() === "" ? NaN : Math.round(Number(form.capacity)),
      location: form.location.trim() || null,
    });
    const next: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    saveMut.mutate({
      id: editing?.id ?? null,
      data: { ...parsed.data, isActive: form.isActive },
    });
  };

  const err = (k?: string) =>
    k ? <p className="text-xs text-red-500">{t(k)}</p> : null;

  return (
    <div>
      <AdminPageHeader
        title={t("adminTable.title")}
        subtitle={t("adminTable.subtitle")}
        actions={
          <Button
            onClick={openCreate}
            className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
          >
            <Plus className="w-4 h-4" />
            {t("adminTable.new")}
          </Button>
        }
      />

      {query.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full rounded-lg" />
          ))}
        </div>
      ) : query.isError ? (
        <EmptyState
          title={t("common.error")}
          description={t("common.errorDesc")}
          action={
            <Button variant="outline" onClick={() => query.refetch()}>
              {t("common.retry")}
            </Button>
          }
        />
      ) : tables.length === 0 ? (
        <EmptyState
          title={t("adminTable.empty")}
          description={t("adminTable.emptyDesc")}
          action={
            <Button
              onClick={openCreate}
              className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
            >
              <Plus className="w-4 h-4" />
              {t("adminTable.new")}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tables.map((table) => (
            <div
              key={table.id}
              className={`rounded-lg border bg-card p-4 lg:p-5 flex flex-col gap-3 transition-opacity ${
                table.isActive ? "border-border" : "border-border opacity-60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="w-10 h-10 rounded-full bg-[var(--gold-muted)] flex items-center justify-center text-[var(--gold)]">
                  <Armchair className="w-5 h-5" />
                </span>
                <Switch
                  checked={table.isActive}
                  aria-label={`${t("adminTable.toggleActive")} — ${table.name}`}
                  disabled={toggleMut.isPending}
                  onCheckedChange={() =>
                    toggleMut.mutate({ id: table.id, isActive: !table.isActive })
                  }
                />
              </div>
              <div>
                <p className="font-display text-lg font-semibold leading-tight">{table.name}</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  × {localizeNumber(table.capacity, lang)} {t("adminTable.guests")}
                </p>
              </div>
              {table.location && (
                <Badge variant="outline" className="w-fit gap-1 text-xs">
                  <MapPin className="w-3 h-3" />
                  {table.location}
                </Badge>
              )}
              <div className="flex items-center justify-end gap-0.5 mt-auto pt-2 border-t border-border/60">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label={t("common.edit")}
                  onClick={() => openEdit(table)}
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <ConfirmDelete
                  onConfirm={async () => {
                    await deleteMut.mutateAsync(table.id);
                  }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                    aria-label={t("common.delete")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </ConfirmDelete>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? t("adminTable.edit") : t("adminTable.new")}
            </DialogTitle>
            <DialogDescription>{t("adminTable.subtitle")}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="tb-name">{t("adminTable.name")}</Label>
              <Input
                id="tb-name"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="T-01"
                dir="ltr"
              />
              {err(errors.name)}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="tb-cap">{t("adminTable.capacity")}</Label>
                <Input
                  id="tb-cap"
                  type="number"
                  min="1"
                  max="40"
                  dir="ltr"
                  value={form.capacity}
                  onChange={(e) => setField("capacity", e.target.value)}
                />
                {err(errors.capacity)}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tb-loc">
                  {t("adminTable.location")}{" "}
                  <span className="text-xs text-muted-foreground">({t("common.optional")})</span>
                </Label>
                <Input
                  id="tb-loc"
                  value={form.location}
                  onChange={(e) => setField("location", e.target.value)}
                  placeholder={t("adminTable.locationHint")}
                />
                {err(errors.location)}
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <Label htmlFor="tb-active" className="text-sm font-normal cursor-pointer">
                {t("common.active")}
              </Label>
              <Switch
                id="tb-active"
                checked={form.isActive}
                onCheckedChange={(v) => setField("isActive", v)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              onClick={submit}
              disabled={saveMut.isPending}
              className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
            >
              {saveMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
