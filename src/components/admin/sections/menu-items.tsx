"use client";

// NOIRÉ — Admin › Menu Items management.

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api-client";
import type { MenuItem } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { formatPrice, localizeNumber } from "@/lib/i18n";
import {
  AdminPageHeader,
  AdminPagination,
  ConfirmDelete,
  ImageField,
} from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

// ---------- form model ----------
interface DishForm {
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  price: string;
  discountedPrice: string;
  categoryId: string;
  image: string;
  prepTime: string;
  calories: string;
  ingredientsEn: string;
  ingredientsBn: string;
  tags: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  isChefsSpecial: boolean;
}

const emptyForm: DishForm = {
  nameEn: "",
  nameBn: "",
  descriptionEn: "",
  descriptionBn: "",
  price: "",
  discountedPrice: "",
  categoryId: "",
  image: "",
  prepTime: "15",
  calories: "",
  ingredientsEn: "",
  ingredientsBn: "",
  tags: "",
  isAvailable: true,
  isFeatured: false,
  isPopular: false,
  isChefsSpecial: false,
};

// Mirrors src/lib/schemas.ts menuItemCreateSchema. Messages are i18n keys.
const dishSchema = z.object({
  nameEn: z.string().trim().min(1, "adminMenu.err.nameEn").max(120, "adminMenu.err.nameEn"),
  nameBn: z.string().trim().min(1, "adminMenu.err.nameBn").max(120, "adminMenu.err.nameBn"),
  descriptionEn: z
    .string()
    .trim()
    .min(1, "adminMenu.err.descEn")
    .max(2000, "adminMenu.err.descEn"),
  descriptionBn: z
    .string()
    .trim()
    .min(1, "adminMenu.err.descBn")
    .max(2000, "adminMenu.err.descBn"),
  price: z
    .number({ message: "adminMenu.err.price" })
    .positive("adminMenu.err.price")
    .max(1_000_000, "adminMenu.err.price"),
  discountedPrice: z
    .number({ message: "adminMenu.err.discount" })
    .positive("adminMenu.err.discount")
    .max(1_000_000, "adminMenu.err.discount")
    .nullable(),
  image: z.string().trim().min(1, "adminMenu.err.image").max(1000, "adminMenu.err.image"),
  categoryId: z.string().min(1, "adminMenu.err.category"),
  prepTime: z
    .number({ message: "adminMenu.err.prepTime" })
    .int("adminMenu.err.prepTime")
    .min(1, "adminMenu.err.prepTime")
    .max(300, "adminMenu.err.prepTime"),
  calories: z
    .number({ message: "adminMenu.err.calories" })
    .int("adminMenu.err.calories")
    .min(0, "adminMenu.err.calories")
    .max(5000, "adminMenu.err.calories")
    .nullable(),
  ingredientsEn: z.string().max(1500).nullable(),
  ingredientsBn: z.string().max(1500).nullable(),
  tags: z.string().max(500).nullable(),
});

function parseTags(raw: string | null | undefined): string {
  if (!raw) return "";
  try {
    const arr: unknown = JSON.parse(raw);
    return Array.isArray(arr) ? arr.map(String).join(", ") : raw;
  } catch {
    return raw;
  }
}

export function AdminMenuItems() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const symbol = settings?.currencySymbol || "৳";
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<DishForm>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Debounced search
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [searchInput]);

  const itemsQuery = useQuery({
    queryKey: ["admin-menu-items", search, category, page],
    queryFn: () =>
      adminApi.listMenuItems({
        search: search || undefined,
        category: category === "all" ? undefined : category,
        page,
        limit: 10,
      }),
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => adminApi.listCategories(),
  });
  const categories = categoriesQuery.data?.categories ?? [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-menu-items"] });
  };

  const saveMut = useMutation({
    mutationFn: (vars: { id: string | null; data: Partial<MenuItem> }) =>
      adminApi.saveMenuItem(vars.id, vars.data),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminMenu.saved"));
      setDialogOpen(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => adminApi.deleteMenuItem(id),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminMenu.deleted"));
    },
  });

  const toggleMut = useMutation({
    mutationFn: (vars: { id: string; isAvailable: boolean }) =>
      adminApi.saveMenuItem(vars.id, { isAvailable: vars.isAvailable }),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminMenu.saved"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const setField = <K extends keyof DishForm>(key: K, value: DishForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? "" });
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditing(item);
    setForm({
      nameEn: item.nameEn,
      nameBn: item.nameBn,
      descriptionEn: item.descriptionEn,
      descriptionBn: item.descriptionBn,
      price: String(item.price),
      discountedPrice: item.discountedPrice == null ? "" : String(item.discountedPrice),
      categoryId: item.categoryId,
      image: item.image,
      prepTime: String(item.prepTime ?? 15),
      calories: item.calories == null ? "" : String(item.calories),
      ingredientsEn: item.ingredientsEn ?? "",
      ingredientsBn: item.ingredientsBn ?? "",
      tags: parseTags(item.tags),
      isAvailable: item.isAvailable,
      isFeatured: item.isFeatured,
      isPopular: item.isPopular,
      isChefsSpecial: item.isChefsSpecial,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const buildPayload = () => {
    const priceNum = form.price.trim() === "" ? NaN : Number(form.price);
    const dpNum = form.discountedPrice.trim() === "" ? null : Number(form.discountedPrice);
    const prepNum = form.prepTime.trim() === "" ? NaN : Math.round(Number(form.prepTime));
    const calNum =
      form.calories.trim() === "" ? null : Math.round(Number(form.calories));
    const tagArr = form.tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return {
      nameEn: form.nameEn,
      nameBn: form.nameBn,
      descriptionEn: form.descriptionEn,
      descriptionBn: form.descriptionBn,
      price: priceNum,
      discountedPrice: dpNum,
      image: form.image,
      categoryId: form.categoryId,
      prepTime: prepNum,
      calories: calNum,
      ingredientsEn: form.ingredientsEn.trim() || null,
      ingredientsBn: form.ingredientsBn.trim() || null,
      tags: tagArr.length ? JSON.stringify(tagArr) : null,
    };
  };

  const submit = () => {
    const parsed = dishSchema.safeParse(buildPayload());
    const next: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
    }
    // Cross-field rule: discountedPrice must be < price
    const price = Number(form.price);
    const dp = form.discountedPrice.trim() === "" ? null : Number(form.discountedPrice);
    if (!next.price && !next.discountedPrice && dp !== null && dp >= price) {
      next.discountedPrice = "adminMenu.err.discount";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    saveMut.mutate({
      id: editing?.id ?? null,
      data: {
        ...parsed.data,
        isAvailable: form.isAvailable,
        isFeatured: form.isFeatured,
        isPopular: form.isPopular,
        isChefsSpecial: form.isChefsSpecial,
      },
    });
  };

  const err = (k?: string) =>
    k ? <p className="text-xs text-red-500">{t(k)}</p> : null;

  const items = itemsQuery.data?.items ?? [];
  const total = itemsQuery.data?.total ?? 0;
  const pages = itemsQuery.data?.pages ?? 1;
  const catName = (item: MenuItem) =>
    item.category ? (lang === "bn" ? item.category.nameBn : item.category.nameEn) : "—";

  return (
    <div>
      <AdminPageHeader
        title={t("adminMenu.title")}
        subtitle={t("adminMenu.subtitle")}
        actions={
          <Button
            onClick={openCreate}
            className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
          >
            <Plus className="w-4 h-4" />
            {t("adminMenu.newDish")}
          </Button>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center mb-4">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t("adminMenu.searchPlaceholder")}
            className="pl-9"
            aria-label={t("adminMenu.searchPlaceholder")}
          />
        </div>
        <Select
          value={category}
          onValueChange={(v) => {
            setCategory(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-48" aria-label={t("adminMenu.allCategories")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("adminMenu.allCategories")}</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {lang === "bn" ? c.nameBn : c.nameEn}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!itemsQuery.isLoading && total > 0 && (
          <span className="text-xs text-muted-foreground sm:ml-auto">
            {localizeNumber(total, lang)} {t("adminMenu.dishCount")}
          </span>
        )}
      </div>

      {/* Content */}
      {itemsQuery.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-md" />
          ))}
        </div>
      ) : itemsQuery.isError ? (
        <EmptyState
          title={t("common.error")}
          description={t("common.errorDesc")}
          action={
            <Button variant="outline" onClick={() => itemsQuery.refetch()}>
              {t("common.retry")}
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={t("adminMenu.empty")}
          description={t("adminMenu.emptyDesc")}
          action={
            <Button
              onClick={openCreate}
              className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
            >
              <Plus className="w-4 h-4" />
              {t("adminMenu.newDish")}
            </Button>
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">{t("common.image")}</TableHead>
                  <TableHead>{t("adminMenu.dish")}</TableHead>
                  <TableHead>{t("adminMenu.category")}</TableHead>
                  <TableHead>{t("common.price")}</TableHead>
                  <TableHead className="hidden md:table-cell">{t("common.status")}</TableHead>
                  <TableHead className="text-right">{t("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <img
                        src={item.image}
                        alt={lang === "bn" ? item.nameBn : item.nameEn}
                        loading="lazy"
                        className="w-14 h-14 rounded object-cover"
                      />
                    </TableCell>
                    <TableCell>
                      <p className="font-medium leading-tight">
                        {lang === "bn" ? item.nameBn : item.nameEn}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lang === "bn" ? item.nameEn : item.nameBn}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {catName(item)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {item.discountedPrice ? (
                        <div className="flex flex-col leading-tight">
                          <span className="font-semibold text-[var(--gold)]">
                            {formatPrice(item.discountedPrice, symbol, lang)}
                          </span>
                          <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(item.price, symbol, lang)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-semibold text-[var(--gold)]">
                          {formatPrice(item.price, symbol, lang)}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {item.isFeatured && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 border-[var(--gold)]/40 text-[var(--gold)]"
                          >
                            {t("adminMenu.flagFeatured")}
                          </Badge>
                        )}
                        {item.isPopular && (
                          <Badge variant="outline" className="text-[10px] px-1.5">
                            {t("adminMenu.flagPopular")}
                          </Badge>
                        )}
                        {item.isChefsSpecial && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 border-[var(--wine)]/40 text-[var(--wine)]"
                          >
                            {t("adminMenu.flagChef")}
                          </Badge>
                        )}
                        {item.isAvailable ? (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                          >
                            {t("adminMenu.flagAvailable")}
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30"
                          >
                            {t("adminMenu.unavailable")}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9"
                          aria-label={t("common.edit")}
                          onClick={() => openEdit(item)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9"
                          aria-label={t("adminMenu.toggleAvailability")}
                          disabled={toggleMut.isPending}
                          onClick={() =>
                            toggleMut.mutate({ id: item.id, isAvailable: !item.isAvailable })
                          }
                        >
                          {item.isAvailable ? (
                            <Eye className="w-4 h-4 text-[var(--gold)]" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-muted-foreground" />
                          )}
                        </Button>
                        <ConfirmDelete
                          onConfirm={async () => {
                            await deleteMut.mutateAsync(item.id);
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
          <AdminPagination page={page} pages={pages} onPage={setPage} />
        </>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg lg:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? t("adminMenu.editDish") : t("adminMenu.newDish")}
            </DialogTitle>
            <DialogDescription>{t("adminMenu.subtitle")}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="mi-name-en">{t("adminMenu.nameEn")}</Label>
              <Input
                id="mi-name-en"
                value={form.nameEn}
                onChange={(e) => setField("nameEn", e.target.value)}
                dir="ltr"
              />
              {err(errors.nameEn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mi-name-bn">{t("adminMenu.nameBn")}</Label>
              <Input
                id="mi-name-bn"
                value={form.nameBn}
                onChange={(e) => setField("nameBn", e.target.value)}
                dir="ltr"
                lang="bn"
              />
              {err(errors.nameBn)}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="mi-desc-en">{t("adminMenu.descEn")}</Label>
              <Textarea
                id="mi-desc-en"
                rows={2}
                value={form.descriptionEn}
                onChange={(e) => setField("descriptionEn", e.target.value)}
                dir="ltr"
              />
              {err(errors.descriptionEn)}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="mi-desc-bn">{t("adminMenu.descBn")}</Label>
              <Textarea
                id="mi-desc-bn"
                rows={2}
                value={form.descriptionBn}
                onChange={(e) => setField("descriptionBn", e.target.value)}
                lang="bn"
              />
              {err(errors.descriptionBn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mi-price">{t("common.price")}</Label>
              <Input
                id="mi-price"
                type="number"
                min="0"
                step="0.01"
                dir="ltr"
                value={form.price}
                onChange={(e) => setField("price", e.target.value)}
              />
              {err(errors.price)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mi-dprice">
                {t("adminMenu.discountedPrice")}{" "}
                <span className="text-xs text-muted-foreground">({t("common.optional")})</span>
              </Label>
              <Input
                id="mi-dprice"
                type="number"
                min="0"
                step="0.01"
                dir="ltr"
                value={form.discountedPrice}
                onChange={(e) => setField("discountedPrice", e.target.value)}
              />
              {err(errors.discountedPrice)}
            </div>
            <div className="space-y-1.5">
              <Label>{t("adminMenu.category")}</Label>
              <Select
                value={form.categoryId}
                onValueChange={(v) => setField("categoryId", v)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("adminMenu.pickCategory")} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {lang === "bn" ? c.nameBn : c.nameEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {err(errors.categoryId)}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="mi-prep">{t("adminMenu.prepTime")}</Label>
                <Input
                  id="mi-prep"
                  type="number"
                  min="1"
                  dir="ltr"
                  value={form.prepTime}
                  onChange={(e) => setField("prepTime", e.target.value)}
                />
                {err(errors.prepTime)}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mi-cal">
                  {t("adminMenu.calories")}{" "}
                  <span className="text-xs text-muted-foreground">({t("common.optional")})</span>
                </Label>
                <Input
                  id="mi-cal"
                  type="number"
                  min="0"
                  dir="ltr"
                  value={form.calories}
                  onChange={(e) => setField("calories", e.target.value)}
                />
                {err(errors.calories)}
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <ImageField
                label={t("common.image")}
                value={form.image}
                onChange={(url) => setField("image", url)}
              />
              {err(errors.image)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mi-ing-en">{t("adminMenu.ingredientsEn")}</Label>
              <Textarea
                id="mi-ing-en"
                rows={2}
                value={form.ingredientsEn}
                onChange={(e) => setField("ingredientsEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mi-ing-bn">{t("adminMenu.ingredientsBn")}</Label>
              <Textarea
                id="mi-ing-bn"
                rows={2}
                value={form.ingredientsBn}
                onChange={(e) => setField("ingredientsBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mi-tags">
                {t("adminMenu.tags")}{" "}
                <span className="text-xs text-muted-foreground">({t("adminMenu.tagsHint")})</span>
              </Label>
              <Input
                id="mi-tags"
                value={form.tags}
                onChange={(e) => setField("tags", e.target.value)}
                placeholder="signature, spicy"
                dir="ltr"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:col-span-2">
              {(
                [
                  ["isAvailable", "adminMenu.available", "mi-sw-av"],
                  ["isFeatured", "adminMenu.flagFeatured", "mi-sw-fe"],
                  ["isPopular", "adminMenu.flagPopular", "mi-sw-po"],
                  ["isChefsSpecial", "adminMenu.flagChef", "mi-sw-ch"],
                ] as const
              ).map(([key, labelKey, id]) => (
                <div
                  key={id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2"
                >
                  <Label htmlFor={id} className="text-sm font-normal cursor-pointer">
                    {t(labelKey)}
                  </Label>
                  <Switch
                    id={id}
                    checked={form[key]}
                    onCheckedChange={(v) => setField(key, v)}
                  />
                </div>
              ))}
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
