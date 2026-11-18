"use client";

import { motion as m } from "framer-motion";
import { useI18n } from "@/components/providers/app-providers";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export function InnerPageHero({
  title,
  subtitle,
  image,
}: {
  title: string;
  subtitle?: string;
  image: string;
}) {
  return (
    <section className="relative h-[46vh] min-h-[320px] max-h-[540px] overflow-hidden">
      { }
      <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 cinematic-overlay" />
      <div className="relative h-full flex flex-col items-center justify-end pb-14 lg:pb-20 text-center px-4">
        <m.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-4xl lg:text-6xl font-bold text-white tracking-wide"
        >
          {title}
        </m.h1>
        {subtitle && (
          <m.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 max-w-2xl text-white/75 text-sm lg:text-base leading-relaxed"
          >
            {subtitle}
          </m.p>
        )}
        <m.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="mt-5 h-px w-24 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent"
        />
      </div>
    </section>
  );
}

export function LoadingGrid({ count = 8, aspect = "aspect-[4/3]" }: { count?: number; aspect?: string }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-lg overflow-hidden border border-border bg-card">
          <Skeleton className={`w-full ${aspect}`} />
          <div className="p-4 space-y-2.5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
      <AlertTriangle className="w-10 h-10 text-[var(--wine)]" />
      <div>
        <p className="font-display text-xl font-semibold">{t("common.error")}</p>
        <p className="text-sm text-muted-foreground mt-1">{t("common.errorDesc")}</p>
      </div>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" className="mt-2">
          {t("common.retry")}
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
      <span className="gold-divider text-[var(--gold)] text-xs uppercase tracking-[0.3em] mb-1">✦ ✦ ✦</span>
      <p className="font-display text-2xl font-semibold">{title}</p>
      {description && <p className="text-sm text-muted-foreground max-w-md">{description}</p>}
      {action}
    </div>
  );
}
