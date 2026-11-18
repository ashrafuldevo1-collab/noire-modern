"use client";

// NOIRÉ — Admin › Categories management.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { ImageOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api-client";
import type { Category } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { localizeNumber } from "@/lib/i18n";
import { AdminPageHeader, ConfirmDelete, ImageField } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface CatForm {
  nameEn: string;
  nameBn: string;
  slug: string;
  descriptionEn: string;
  descriptionBn: string;
  image: string;
  sortOrder: string;
  isActive: boolean;
}

const emptyForm: CatForm = {
  nameEn: "",
  nameBn: "",
  slug: "",
  descriptionEn: "",
  descriptionBn: "",
  image: "",
  sortOrder: "0",
  isActive: true,
};

// Mirrors src/lib/schemas.ts categoryCreateSchema. Messages are i18n keys.
const catSchema = z.object({
  nameEn: z.string().trim().min(1, "adminCat.err.nameEn").max(80, "adminCat.err.nameEn"),
  nameBn: z.string().trim().min(1, "adminCat.err.nameBn").max(80, "adminCat.err.nameBn"),
  slug: z
    .string()
    .trim()
    .min(1, "adminCat.err.slug")
    .max(80, "adminCat.err.slug")
    .regex(/^[a-z0-9-]+$/, "adminCat.err.slug"),
  descriptionEn: z.string().max(500).nullable(),
  descriptionBn: z.string().max(500).nullable(),
  image: z.string().max(1000).nullable(),
  sortOrder: z.number().int().min(0),
});

function slugify(v: string): string {
  return v
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Inline, self-contained sort-order input — commits on blur / Enter.
// The parent remounts it via `key` when the saved value changes, so local state stays fresh.
function SortOrderInput({
  value,
  label,
  onSave,
}: {
  value: number;
  label: string;
  onSave: (n: number) => void;
}) {
  const [local, setLocal] = useState(String(value));
  const commit = () => {
    const n = Math.round(Number(local));
    if (Number.isNaN(n) || n < 0 || n === value) {
      setLocal(String(value));
      return;
    }
    onSave(n);
  };
  return (
    <Input
      type="number"
      min="0"
      dir="ltr"
      aria-label={label}
      className="h-9 w-16 text-center"
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}

export function AdminCategories() {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CatForm>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const query = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => adminApi.listCategories(),
  });
  const categories = query.data?.categories ?? [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    queryClient.invalidateQueries({ queryKey: ["admin-menu-items"] });
  };

  const saveMut = useMutation({
    mutationFn: (vars: { id: string | null; data: Partial<Category> }) =>
      adminApi.saveCategory(vars.id, vars.data),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminCat.saved"));
      setDialogOpen(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminCat.deleted"));
    },
  });

  const setField = <K extends keyof CatForm>(key: K, value: CatForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setSlugTouched(false);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      nameEn: cat.nameEn,
      nameBn: cat.nameBn,
      slug: cat.slug,
      descriptionEn: cat.descriptionEn ?? "",
      descriptionBn: cat.descriptionBn ?? "",
      image: cat.image ?? "",
      sortOrder: String(cat.sortOrder ?? 0),
      isActive: cat.isActive,
    });
    setSlugTouched(true); // keep stored slug as-is unless the admin edits it
    setErrors({});
    setDialogOpen(true);
  };

  const submit = () => {
    const parsed = catSchema.safeParse({
      nameEn: form.nameEn,
      nameBn: form.nameBn,
      slug: form.slug,
      descriptionEn: form.descriptionEn.trim() || null,
      descriptionBn: form.descriptionBn.trim() || null,
      image: form.image.trim() || null,
      sortOrder: Number.isFinite(Number(form.sortOrder))
        ? Math.max(0, Math.round(Number(form.sortOrder)))
        : 0,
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
        title={t("adminCat.title")}
        subtitle={t("adminCat.subtitle")}
        actions={
          <Button
            onClick={openCreate}
            className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
          >
            <Plus className="w-4 h-4" />
            {t("adminCat.new")}
          </Button>
        }
      />

      {query.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-md" />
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
      ) : categories.length === 0 ? (
        <EmptyState
          title={t("adminCat.empty")}
          description={t("adminCat.emptyDesc")}
          action={
            <Button
              onClick={openCreate}
              className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
            >
              <Plus className="w-4 h-4" />
              {t("adminCat.new")}
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">{t("common.image")}</TableHead>
                <TableHead>{t("adminCat.title")}</TableHead>
                <TableHead className="hidden sm:table-cell">{t("adminCat.slug")}</TableHead>
                <TableHead>{t("adminCat.items")}</TableHead>
                <TableHead>{t("common.active")}</TableHead>
                <TableHead>{t("adminCat.sortOrder")}</TableHead>
                <TableHead className="text-right">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell>
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={lang === "bn" ? cat.nameBn : cat.nameEn}
                        loading="lazy"
                        className="w-12 h-12 rounded object-cover"
                      />
                    ) : (
                      <span className="w-12 h-12 rounded bg-muted flex items-center justify-center text-muted-foreground">
                        <ImageOff className="w-4 h-4" />
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium leading-tight">
                      {lang === "bn" ? cat.nameBn : cat.nameEn}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {lang === "bn" ? cat.nameEn : cat.nameBn}
                    </p>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <code className="text-xs text-muted-foreground font-mono">{cat.slug}</code>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {localizeNumber(cat.itemCount ?? 0, lang)} {t("adminCat.items")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={cat.isActive}
                      aria-label={`${t("adminCat.toggleActive")} — ${
                        lang === "bn" ? cat.nameBn : cat.nameEn
                      }`}
                      disabled={saveMut.isPending}
                      onCheckedChange={() =>
                        saveMut.mutate({ id: cat.id, data: { isActive: !cat.isActive } })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <SortOrderInput
                      key={`${cat.id}:${cat.sortOrder}`}
                      value={cat.sortOrder}
                      label={`${t("adminCat.editSort")} — ${
                        lang === "bn" ? cat.nameBn : cat.nameEn
                      }`}
                      onSave={(n) => saveMut.mutate({ id: cat.id, data: { sortOrder: n } })}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        aria-label={t("common.edit")}
                        onClick={() => openEdit(cat)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <ConfirmDelete
                        onConfirm={async () => {
                          await deleteMut.mutateAsync(cat.id);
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
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg lg:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? t("adminCat.edit") : t("adminCat.new")}
            </DialogTitle>
            <DialogDescription>{t("adminCat.subtitle")}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name-en">{t("adminCat.nameEn")}</Label>
              <Input
                id="cat-name-en"
                value={form.nameEn}
                onChange={(e) => {
                  setField("nameEn", e.target.value);
                  if (!slugTouched && !editing) setField("slug", slugify(e.target.value));
                }}
                dir="ltr"
              />
              {err(errors.nameEn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-name-bn">{t("adminCat.nameBn")}</Label>
              <Input
                id="cat-name-bn"
                value={form.nameBn}
                onChange={(e) => setField("nameBn", e.target.value)}
                lang="bn"
              />
              {err(errors.nameBn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-slug">{t("adminCat.slug")}</Label>
              <Input
                id="cat-slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setField("slug", e.target.value);
                }}
                dir="ltr"
                placeholder="starters"
              />
              <p className="text-xs text-muted-foreground">{t("adminCat.slugHint")}</p>
              {err(errors.slug)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-sort">{t("adminCat.sortOrder")}</Label>
              <Input
                id="cat-sort"
                type="number"
                min="0"
                dir="ltr"
                value={form.sortOrder}
                onChange={(e) => setField("sortOrder", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc-en">{t("adminCat.descEn")}</Label>
              <Textarea
                id="cat-desc-en"
                rows={2}
                value={form.descriptionEn}
                onChange={(e) => setField("descriptionEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc-bn">{t("adminCat.descBn")}</Label>
              <Textarea
                id="cat-desc-bn"
                rows={2}
                value={form.descriptionBn}
                onChange={(e) => setField("descriptionBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <ImageField
                label={t("common.image")}
                value={form.image}
                onChange={(url) => setField("image", url)}
              />
            </div>
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2 sm:col-span-2">
              <Label htmlFor="cat-active" className="text-sm font-normal cursor-pointer">
                {t("common.active")}
              </Label>
              <Switch
                id="cat-active"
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
