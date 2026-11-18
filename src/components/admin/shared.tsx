"use client";

// NOIRÉ — Shared building blocks for the Admin dashboard.
// Admin section modules import from here; do not duplicate these.

import { useState } from "react";
import { AlertTriangle, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { adminApi } from "@/lib/api-client";
import { useI18n } from "@/components/providers/app-providers";

// ---------- Page header ----------
export function AdminPageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

// ---------- Stat card ----------
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "default" | "gold" | "wine" | "success";
}) {
  const toneCls =
    tone === "gold"
      ? "text-[var(--gold)]"
      : tone === "wine"
        ? "text-[var(--wine)]"
        : tone === "success"
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-foreground";
  return (
    <div className="rounded-lg border border-border bg-card p-4 lg:p-5 flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
        {icon && <span className="text-muted-foreground/70">{icon}</span>}
      </div>
      <span className={`font-display text-2xl lg:text-3xl font-bold ${toneCls}`}>{value}</span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

// ---------- Status badge ----------
const STATUS_TONES: Record<string, string> = {
  PENDING: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  CONFIRMED: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  PREPARING: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  READY: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
  DELIVERED: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/30",
  COMPLETED: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/30",
  CANCELLED: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  REJECTED: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  PAID: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  FAILED: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <Badge variant="outline" className={`border ${STATUS_TONES[status] ?? "bg-muted text-muted-foreground border-border"}`}>
      {label ?? status}
    </Badge>
  );
}

// ---------- Pagination ----------
export function AdminPagination({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (p: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-4">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        ‹
      </Button>
      <span className="text-xs text-muted-foreground px-2">
        {page} / {pages}
      </span>
      <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        ›
      </Button>
    </div>
  );
}

// ---------- Image field (URL or upload) ----------
export function ImageField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const { t } = useI18n();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const { url } = await adminApi.upload(file);
      onChange(url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("common.uploadFailed"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://…"
          dir="ltr"
        />
        <label className="relative shrink-0">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.currentTarget.value = "";
            }}
          />
          <span
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border bg-muted text-xs cursor-pointer hover:border-[var(--gold)]/60 transition-colors"
            aria-label={t("common.uploadImage")}
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ImagePlus className="w-3.5 h-3.5" />
            )}
            {uploading ? t("common.uploading") : t("common.uploadImage")}
          </span>
        </label>
      </div>
      {value && (
        <div className="relative w-full h-32 rounded-md overflow-hidden border border-border bg-muted">
          { }
          <img src={value} alt="preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={t("common.delete")}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- Confirm delete ----------
export function ConfirmDelete({
  onConfirm,
  title,
  children,
}: {
  onConfirm: () => void | Promise<void>;
  title?: string;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <span
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
      >
        {children}
      </span>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[var(--wine)]" />
            {title ?? t("common.delete")}
          </AlertDialogTitle>
          <AlertDialogDescription>{t("common.confirmDelete")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 hover:bg-red-700"
            disabled={busy}
            onClick={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await onConfirm();
                setOpen(false);
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Delete failed");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t("common.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
