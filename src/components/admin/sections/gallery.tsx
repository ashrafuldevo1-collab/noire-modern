"use client";

// NOIRÉ — Admin › Gallery management.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api-client";
import type { GalleryImage } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { localizeNumber } from "@/lib/i18n";
import { AdminPageHeader, ConfirmDelete, ImageField } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const GALLERY_CATEGORIES = ["interior", "food", "events", "team"] as const;

const CAT_KEYS: Record<string, string> = {
  interior: "adminGallery.catInterior",
  food: "adminGallery.catFood",
  events: "adminGallery.catEvents",
  team: "adminGallery.catTeam",
};

interface GalleryForm {
  titleEn: string;
  titleBn: string;
  image: string;
  category: string;
  sortOrder: string;
  isActive: boolean;
}

const emptyForm: GalleryForm = {
  titleEn: "",
  titleBn: "",
  image: "",
  category: "interior",
  sortOrder: "0",
  isActive: true,
};

// Mirrors src/lib/schemas.ts galleryCreateSchema. Messages are i18n keys.
const gallerySchema = z.object({
  titleEn: z
    .string()
    .trim()
    .min(1, "adminGallery.err.titleEn")
    .max(120, "adminGallery.err.titleEn"),
  titleBn: z
    .string()
    .trim()
    .min(1, "adminGallery.err.titleBn")
    .max(120, "adminGallery.err.titleBn"),
  image: z.string().trim().min(1, "adminGallery.err.image").max(1000, "adminGallery.err.image"),
  category: z.enum(["interior", "food", "events", "team"]),
  sortOrder: z.number().int().min(0),
});

export function AdminGallery() {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryImage | null>(null);
  const [form, setForm] = useState<GalleryForm>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const query = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: () => adminApi.listGallery(),
  });
  const images = query.data?.images ?? [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-gallery"] });
    queryClient.invalidateQueries({ queryKey: ["gallery"] });
  };

  const saveMut = useMutation({
    mutationFn: (vars: { id: string | null; data: Partial<GalleryImage> }) =>
      adminApi.saveGalleryItem(vars.id, vars.data),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminGallery.saved"));
      setDialogOpen(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => adminApi.deleteGalleryItem(id),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminGallery.deleted"));
    },
  });

  const toggleMut = useMutation({
    mutationFn: (vars: { id: string; isActive: boolean }) =>
      adminApi.saveGalleryItem(vars.id, { isActive: vars.isActive }),
    onSuccess: () => invalidate(),
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const setField = <K extends keyof GalleryForm>(key: K, value: GalleryForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (image: GalleryImage) => {
    setEditing(image);
    setForm({
      titleEn: image.titleEn,
      titleBn: image.titleBn,
      image: image.image,
      category: image.category,
      sortOrder: String(image.sortOrder ?? 0),
      isActive: image.isActive,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const submit = () => {
    const parsed = gallerySchema.safeParse({
      titleEn: form.titleEn,
      titleBn: form.titleBn,
      image: form.image,
      category: form.category,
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
        title={t("adminGallery.title")}
        subtitle={t("adminGallery.subtitle")}
        actions={
          <Button
            onClick={openCreate}
            className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
          >
            <Plus className="w-4 h-4" />
            {t("adminGallery.new")}
          </Button>
        }
      />

      {query.isLoading ? (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-lg" />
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
      ) : images.length === 0 ? (
        <EmptyState
          title={t("adminGallery.empty")}
          description={t("adminGallery.emptyDesc")}
          action={
            <Button
              onClick={openCreate}
              className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
            >
              <Plus className="w-4 h-4" />
              {t("adminGallery.new")}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {images.map((image) => {
            const title = lang === "bn" ? image.titleBn : image.titleEn;
            return (
              <div
                key={image.id}
                className={`rounded-lg border border-border bg-card overflow-hidden flex flex-col ${
                  image.isActive ? "" : "opacity-60"
                }`}
              >
                <div className="relative aspect-square">
                  <img
                    src={image.image}
                    alt={title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-black/70 text-white text-[10px] uppercase tracking-[0.18em] px-2 py-1 rounded-full">
                    {t(CAT_KEYS[image.category] ?? image.category)}
                  </span>
                  <span
                    dir="ltr"
                    className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded"
                  >
                    #{localizeNumber(image.sortOrder, lang)}
                  </span>
                </div>
                <div className="p-3 flex flex-col gap-2 flex-1">
                  <p className="text-sm font-medium leading-tight truncate" title={title}>
                    {title}
                  </p>
                  <div className="flex items-center justify-between gap-1 mt-auto">
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                      {image.isActive ? (
                        <Eye className="w-4 h-4 text-[var(--gold)]" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      )}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <Switch
                        checked={image.isActive}
                        aria-label={`${t("adminGallery.showToggle")} — ${title}`}
                        disabled={toggleMut.isPending}
                        onCheckedChange={() =>
                          toggleMut.mutate({ id: image.id, isActive: !image.isActive })
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={t("common.edit")}
                        onClick={() => openEdit(image)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <ConfirmDelete
                        onConfirm={async () => {
                          await deleteMut.mutateAsync(image.id);
                        }}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                          aria-label={t("common.delete")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </ConfirmDelete>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? t("adminGallery.edit") : t("adminGallery.new")}
            </DialogTitle>
            <DialogDescription>{t("adminGallery.subtitle")}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="gl-title-en">{t("adminGallery.titleEn")}</Label>
              <Input
                id="gl-title-en"
                value={form.titleEn}
                onChange={(e) => setField("titleEn", e.target.value)}
                dir="ltr"
              />
              {err(errors.titleEn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gl-title-bn">{t("adminGallery.titleBn")}</Label>
              <Input
                id="gl-title-bn"
                value={form.titleBn}
                onChange={(e) => setField("titleBn", e.target.value)}
                lang="bn"
              />
              {err(errors.titleBn)}
            </div>
            <div className="space-y-1.5">
              <ImageField
                label={t("common.image")}
                value={form.image}
                onChange={(url) => setField("image", url)}
              />
              {err(errors.image)}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>{t("adminGallery.category")}</Label>
                <Select value={form.category} onValueChange={(v) => setField("category", v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GALLERY_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {t(CAT_KEYS[c])}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gl-sort">{t("adminGallery.sortOrder")}</Label>
                <Input
                  id="gl-sort"
                  type="number"
                  min="0"
                  dir="ltr"
                  value={form.sortOrder}
                  onChange={(e) => setField("sortOrder", e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <Label htmlFor="gl-active" className="text-sm font-normal cursor-pointer">
                {t("common.active")}
              </Label>
              <Switch
                id="gl-active"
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
