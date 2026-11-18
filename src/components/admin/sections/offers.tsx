"use client";

// NOIRÉ — Admin › Offers / promotions management.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2, Pencil, Percent, Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api-client";
import type { Offer } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { formatDate, localizeNumber } from "@/lib/i18n";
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

interface OfferForm {
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  discountPercent: string;
  promoTextEn: string;
  promoTextBn: string;
  code: string;
  image: string;
  validFrom: string; // yyyy-mm-dd (input type=date)
  validUntil: string;
  isActive: boolean;
}

const emptyForm: OfferForm = {
  titleEn: "",
  titleBn: "",
  descriptionEn: "",
  descriptionBn: "",
  discountPercent: "",
  promoTextEn: "",
  promoTextBn: "",
  code: "",
  image: "",
  validFrom: "",
  validUntil: "",
  isActive: true,
};

// Mirrors src/lib/schemas.ts offerCreateSchema. Messages are i18n keys.
const offerSchema = z.object({
  titleEn: z.string().trim().min(1, "adminOffer.err.titleEn").max(120, "adminOffer.err.titleEn"),
  titleBn: z.string().trim().min(1, "adminOffer.err.titleBn").max(120, "adminOffer.err.titleBn"),
  descriptionEn: z
    .string()
    .trim()
    .min(1, "adminOffer.err.descEn")
    .max(1500, "adminOffer.err.descEn"),
  descriptionBn: z
    .string()
    .trim()
    .min(1, "adminOffer.err.descBn")
    .max(1500, "adminOffer.err.descBn"),
  discountPercent: z
    .number({ message: "adminOffer.err.discount" })
    .int("adminOffer.err.discount")
    .min(1, "adminOffer.err.discount")
    .max(100, "adminOffer.err.discount")
    .nullable(),
  promoTextEn: z.string().max(80).nullable(),
  promoTextBn: z.string().max(80).nullable(),
  code: z.string().max(30).nullable(),
  image: z.string().max(1000).nullable(),
  validFrom: z.string().datetime({ offset: true }).nullable(),
  validUntil: z.string().datetime({ offset: true }).nullable(),
});

function isoToDateInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function dateInputToIso(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function AdminOffers() {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Offer | null>(null);
  const [form, setForm] = useState<OfferForm>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const query = useQuery({
    queryKey: ["admin-offers"],
    queryFn: () => adminApi.listOffers(),
  });
  const offers = query.data?.offers ?? [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-offers"] });
    queryClient.invalidateQueries({ queryKey: ["offers"] });
  };

  const saveMut = useMutation({
    mutationFn: (vars: { id: string | null; data: Partial<Offer> }) =>
      adminApi.saveOffer(vars.id, vars.data),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminOffer.saved"));
      setDialogOpen(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => adminApi.deleteOffer(id),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminOffer.deleted"));
    },
  });

  const toggleMut = useMutation({
    mutationFn: (vars: { id: string; isActive: boolean }) =>
      adminApi.saveOffer(vars.id, { isActive: vars.isActive }),
    onSuccess: () => invalidate(),
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const setField = <K extends keyof OfferForm>(key: K, value: OfferForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (offer: Offer) => {
    setEditing(offer);
    setForm({
      titleEn: offer.titleEn,
      titleBn: offer.titleBn,
      descriptionEn: offer.descriptionEn,
      descriptionBn: offer.descriptionBn,
      discountPercent: offer.discountPercent == null ? "" : String(offer.discountPercent),
      promoTextEn: offer.promoTextEn ?? "",
      promoTextBn: offer.promoTextBn ?? "",
      code: offer.code ?? "",
      image: offer.image ?? "",
      validFrom: isoToDateInput(offer.validFrom),
      validUntil: isoToDateInput(offer.validUntil),
      isActive: offer.isActive,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const submit = () => {
    const parsed = offerSchema.safeParse({
      titleEn: form.titleEn,
      titleBn: form.titleBn,
      descriptionEn: form.descriptionEn,
      descriptionBn: form.descriptionBn,
      discountPercent:
        form.discountPercent.trim() === ""
          ? null
          : Math.round(Number(form.discountPercent)),
      promoTextEn: form.promoTextEn.trim() || null,
      promoTextBn: form.promoTextBn.trim() || null,
      code: form.code.trim() || null,
      image: form.image.trim() || null,
      validFrom: dateInputToIso(form.validFrom),
      validUntil: dateInputToIso(form.validUntil),
    });
    const next: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
    }
    // Discount must be a valid number when provided
    if (!next.discountPercent && form.discountPercent.trim() !== "") {
      const n = Number(form.discountPercent);
      if (Number.isNaN(n) || n < 1 || n > 100) next.discountPercent = "adminOffer.err.discount";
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

  const isExpired = (offer: Offer) =>
    offer.validUntil ? new Date(offer.validUntil).getTime() < Date.now() : false;

  return (
    <div>
      <AdminPageHeader
        title={t("adminOffer.title")}
        subtitle={t("adminOffer.subtitle")}
        actions={
          <Button
            onClick={openCreate}
            className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
          >
            <Plus className="w-4 h-4" />
            {t("adminOffer.new")}
          </Button>
        }
      />

      {query.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 w-full rounded-lg" />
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
      ) : offers.length === 0 ? (
        <EmptyState
          title={t("adminOffer.empty")}
          description={t("adminOffer.emptyDesc")}
          action={
            <Button
              onClick={openCreate}
              className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
            >
              <Plus className="w-4 h-4" />
              {t("adminOffer.new")}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer) => {
            const expired = isExpired(offer);
            const title = lang === "bn" ? offer.titleBn : offer.titleEn;
            const desc = lang === "bn" ? offer.descriptionBn : offer.descriptionEn;
            return (
              <div
                key={offer.id}
                className={`rounded-lg border border-border bg-card overflow-hidden flex flex-col ${
                  offer.isActive ? "" : "opacity-60"
                }`}
              >
                <div className="relative h-36">
                  {offer.image ? (
                    <img
                      src={offer.image}
                      alt={title}
                      loading="lazy"
                      className="w-full h-36 object-cover"
                    />
                  ) : (
                    <div className="w-full h-36 bg-gradient-to-br from-[var(--gold-muted)] via-card to-card flex items-center justify-center">
                      <Percent className="w-8 h-8 text-[var(--gold)]" />
                    </div>
                  )}
                  {offer.discountPercent ? (
                    <Badge className="absolute top-2 left-2 bg-[var(--wine)] text-white border-none">
                      −{localizeNumber(offer.discountPercent, lang)}%
                    </Badge>
                  ) : null}
                  {expired && (
                    <Badge
                      variant="outline"
                      className="absolute top-2 right-2 bg-black/70 text-white border-transparent"
                    >
                      {t("adminOffer.expired")}
                    </Badge>
                  )}
                </div>
                <div className="p-4 flex flex-col gap-2 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold leading-tight">{title}</h3>
                    <Switch
                      checked={offer.isActive}
                      aria-label={`${t("adminOffer.toggleActive")} — ${title}`}
                      disabled={toggleMut.isPending}
                      onCheckedChange={() =>
                        toggleMut.mutate({ id: offer.id, isActive: !offer.isActive })
                      }
                    />
                  </div>
                  {offer.code && (
                    <code
                      dir="ltr"
                      className="w-fit text-xs font-mono bg-muted px-2 py-1 rounded border border-border tracking-widest"
                    >
                      {offer.code}
                    </code>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-2">{desc}</p>
                  {(offer.validFrom || offer.validUntil) && (
                    <p className="text-xs text-muted-foreground mt-auto">
                      {offer.validFrom ? formatDate(offer.validFrom, lang) : "…"}
                      {" → "}
                      {offer.validUntil ? formatDate(offer.validUntil, lang) : "…"}
                    </p>
                  )}
                  <div className="flex items-center justify-end gap-0.5 pt-2 border-t border-border/60">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      aria-label={t("common.edit")}
                      onClick={() => openEdit(offer)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <ConfirmDelete
                      onConfirm={async () => {
                        await deleteMut.mutateAsync(offer.id);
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
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg lg:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? t("adminOffer.edit") : t("adminOffer.new")}
            </DialogTitle>
            <DialogDescription>{t("adminOffer.subtitle")}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="of-title-en">{t("adminOffer.titleEn")}</Label>
              <Input
                id="of-title-en"
                value={form.titleEn}
                onChange={(e) => setField("titleEn", e.target.value)}
                dir="ltr"
              />
              {err(errors.titleEn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="of-title-bn">{t("adminOffer.titleBn")}</Label>
              <Input
                id="of-title-bn"
                value={form.titleBn}
                onChange={(e) => setField("titleBn", e.target.value)}
                lang="bn"
              />
              {err(errors.titleBn)}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="of-desc-en">{t("adminOffer.descEn")}</Label>
              <Textarea
                id="of-desc-en"
                rows={2}
                value={form.descriptionEn}
                onChange={(e) => setField("descriptionEn", e.target.value)}
                dir="ltr"
              />
              {err(errors.descriptionEn)}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="of-desc-bn">{t("adminOffer.descBn")}</Label>
              <Textarea
                id="of-desc-bn"
                rows={2}
                value={form.descriptionBn}
                onChange={(e) => setField("descriptionBn", e.target.value)}
                lang="bn"
              />
              {err(errors.descriptionBn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="of-discount">
                {t("adminOffer.discount")}{" "}
                <span className="text-xs text-muted-foreground">({t("common.optional")})</span>
              </Label>
              <Input
                id="of-discount"
                type="number"
                min="1"
                max="100"
                dir="ltr"
                value={form.discountPercent}
                onChange={(e) => setField("discountPercent", e.target.value)}
              />
              {err(errors.discountPercent)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="of-code">
                {t("adminOffer.code")}{" "}
                <span className="text-xs text-muted-foreground">({t("common.optional")})</span>
              </Label>
              <Input
                id="of-code"
                value={form.code}
                onChange={(e) => setField("code", e.target.value.toUpperCase())}
                dir="ltr"
                placeholder="NOIRE25"
                className="font-mono tracking-widest uppercase"
              />
              <p className="text-xs text-muted-foreground">{t("adminOffer.codeHint")}</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="of-promo-en">{t("adminOffer.promoTextEn")}</Label>
              <Input
                id="of-promo-en"
                value={form.promoTextEn}
                onChange={(e) => setField("promoTextEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="of-promo-bn">{t("adminOffer.promoTextBn")}</Label>
              <Input
                id="of-promo-bn"
                value={form.promoTextBn}
                onChange={(e) => setField("promoTextBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="of-from">
                {t("adminOffer.validFrom")}{" "}
                <span className="text-xs text-muted-foreground">({t("common.optional")})</span>
              </Label>
              <Input
                id="of-from"
                type="date"
                dir="ltr"
                value={form.validFrom}
                onChange={(e) => setField("validFrom", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="of-until">
                {t("adminOffer.validUntil")}{" "}
                <span className="text-xs text-muted-foreground">({t("common.optional")})</span>
              </Label>
              <Input
                id="of-until"
                type="date"
                dir="ltr"
                value={form.validUntil}
                onChange={(e) => setField("validUntil", e.target.value)}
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
              <Label htmlFor="of-active" className="text-sm font-normal cursor-pointer">
                {t("common.active")}
              </Label>
              <Switch
                id="of-active"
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
